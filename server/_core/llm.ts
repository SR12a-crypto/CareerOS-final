import { ENV } from "./env";

export type Role = "system" | "user" | "assistant" | "tool" | "function";

export type TextContent = {
  type: "text";
  text: string;
  annotations?: unknown[];
};
export type ImageContent = {
  type: "image_url";
  image_url: { url: string; detail?: "auto" | "low" | "high" };
};
export type FileContent = {
  type: "file_url";
  file_url: {
    url: string;
    mime_type?:
      | "audio/mpeg"
      | "audio/wav"
      | "application/pdf"
      | "audio/mp4"
      | "video/mp4";
  };
};
export type MessageContent = string | TextContent | ImageContent | FileContent;

export type Message = {
  role: Role;
  content: MessageContent | MessageContent[] | null;
  name?: string;
  tool_call_id?: string;
  annotations?: unknown[];
  [key: string]: unknown;
};

export type FunctionTool = {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
};

export type WebSearchTool = {
  type: "web_search";
  web_search_tool_conf?: {
    max_uses?: number;
    allowed_domains?: string[];
    blocked_domains?: string[];
    search_context_size?: "low" | "medium" | "high";
    user_location?: Record<string, unknown>;
  };
};

export type Tool = FunctionTool | WebSearchTool;
export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = {
  type: "function";
  function: { name: string };
};
export type ToolChoice =
  | ToolChoicePrimitive
  | ToolChoiceByName
  | ToolChoiceExplicit;

export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  maxTokens?: number;
  max_tokens?: number;
  maxCompletionTokens?: number;
  max_completion_tokens?: number;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  model?: string;
  thinking?: Record<string, unknown>;
  reasoning?: Record<string, unknown>;
  timeoutMs?: number;
};

export type ToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};
export type InvokeResult = {
  id?: string;
  created?: number;
  model?: string;
  choices?: Array<{
    index: number;
    message: Message & { tool_calls?: ToolCall[] };
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  error?: {
    message?: string;
    type?: string;
    code?: string | number;
    retry_able?: boolean;
    fatal?: boolean;
  };
  [key: string]: unknown;
};

export type JsonSchema = {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
};
export type OutputSchema = JsonSchema;
export type ResponseFormat =
  | { type: "text" }
  | { type: "json_object" }
  | { type: "json_schema"; json_schema: JsonSchema };

const ensureArray = (
  value: MessageContent | MessageContent[] | null
): MessageContent[] =>
  value === null ? [] : Array.isArray(value) ? value : [value];

const normalizeContentPart = (
  part: MessageContent
): TextContent | ImageContent | FileContent => {
  if (typeof part === "string") return { type: "text", text: part };
  if (
    part.type === "text" ||
    part.type === "image_url" ||
    part.type === "file_url"
  )
    return part;
  throw new Error("Unsupported message content part");
};

const normalizeMessage = (message: Message) => {
  const { role, name, tool_call_id } = message;
  if (role === "tool" || role === "function") {
    const content = ensureArray(message.content)
      .map(part => (typeof part === "string" ? part : JSON.stringify(part)))
      .join("\n");
    return { role, name, tool_call_id, content };
  }
  const contentParts = ensureArray(message.content).map(normalizeContentPart);
  if (contentParts.length === 1 && contentParts[0]?.type === "text") {
    return { role, name, content: contentParts[0].text };
  }
  return { role, name, content: contentParts };
};

const normalizeToolChoice = (
  toolChoice: ToolChoice | undefined,
  tools: Tool[] | undefined
): ToolChoiceExplicit | "none" | "auto" | undefined => {
  if (!toolChoice) return undefined;
  if (toolChoice === "none" || toolChoice === "auto") return toolChoice;
  if (toolChoice === "required") {
    if (!tools || tools.length === 0)
      throw new Error(
        "tool_choice 'required' was provided but no tools were configured"
      );
    if (tools.length > 1 || tools[0]?.type !== "function")
      throw new Error("tool_choice 'required' needs a single function tool");
    return { type: "function", function: { name: tools[0].function.name } };
  }
  if ("name" in toolChoice)
    return { type: "function", function: { name: toolChoice.name } };
  return toolChoice;
};

const platformApiBase = () => {
  if (!ENV.forgeApiUrl.trim())
    throw new Error("MANUS_API_URL is not configured");
  return ENV.forgeApiUrl.replace(/\/$/, "");
};
const resolveApiUrl = () => `${platformApiBase()}/v1/chat/completions`;
const assertApiKey = () => {
  if (!ENV.forgeApiKey) throw new Error("MANUS_API_KEY is not configured");
};

const normalizeResponseFormat = ({
  responseFormat,
  response_format,
  outputSchema,
  output_schema,
}: {
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
}): ResponseFormat | undefined => {
  const explicitFormat = responseFormat || response_format;
  if (explicitFormat) {
    if (
      explicitFormat.type === "json_schema" &&
      !explicitFormat.json_schema?.schema
    ) {
      throw new Error(
        "responseFormat json_schema requires a defined schema object"
      );
    }
    return explicitFormat;
  }
  const schema = outputSchema || output_schema;
  if (!schema) return undefined;
  if (!schema.name || !schema.schema)
    throw new Error("outputSchema requires both name and schema");
  return {
    type: "json_schema",
    json_schema: {
      name: schema.name,
      schema: schema.schema,
      ...(typeof schema.strict === "boolean" ? { strict: schema.strict } : {}),
    },
  };
};

const RETRY_MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 400;
const RETRY_MAX_DELAY_MS = 8_000;
const DEFAULT_TIMEOUT_MS = 45_000;
type FetchInit = NonNullable<Parameters<typeof fetch>[1]>;
const sleep = (ms: number) =>
  new Promise<void>(resolve => setTimeout(resolve, ms));
const parseRetryAfter = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
};
const computeBackoffDelay = (attempt: number, retryAfterMs?: number) => {
  const cap = Math.min(RETRY_BASE_DELAY_MS * 2 ** attempt, RETRY_MAX_DELAY_MS);
  return Math.min(
    Math.max(cap / 2 + Math.random() * (cap / 2), retryAfterMs ?? 0),
    RETRY_MAX_DELAY_MS
  );
};
const isTransientStatus = (status: number) =>
  status === 408 || status === 409 || status === 429 || status >= 500;

const fetchWithBackoff = async (
  url: string,
  init: FetchInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  retryResponse?: (response: Response) => Promise<boolean>
): Promise<Response> => {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      const retryBody =
        response.ok && retryResponse ? await retryResponse(response) : false;
      if (
        (!retryBody && (response.ok || !isTransientStatus(response.status))) ||
        attempt === RETRY_MAX_RETRIES
      )
        return response;
      const retryAfterMs = parseRetryAfter(response.headers.get("retry-after"));
      try {
        await response.body?.cancel();
      } catch {
        /* settled response */
      }
      await sleep(computeBackoffDelay(attempt, retryAfterMs));
    } catch (error) {
      clearTimeout(timer);
      lastError = error;
      if (attempt === RETRY_MAX_RETRIES) throw error;
      await sleep(computeBackoffDelay(attempt));
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("LLM request failed after exhausting retries");
};

export class LlmError extends Error {
  readonly status?: number;
  readonly retryable: boolean;
  constructor(
    message: string,
    options: { status?: number; retryable?: boolean } = {}
  ) {
    super(message);
    this.name = "LlmError";
    this.status = options.status;
    this.retryable = options.retryable ?? false;
  }
}

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  assertApiKey();
  const {
    messages,
    tools,
    toolChoice,
    tool_choice,
    outputSchema,
    output_schema,
    responseFormat,
    response_format,
    model,
    thinking,
    reasoning,
    maxTokens,
    max_tokens,
    maxCompletionTokens,
    max_completion_tokens,
    timeoutMs,
  } = params;
  const payload: Record<string, unknown> = {
    messages: messages.map(normalizeMessage),
  };
  if (model) payload.model = model;
  if (tools?.length) payload.tools = tools;
  const normalizedToolChoice = normalizeToolChoice(
    toolChoice || tool_choice,
    tools
  );
  if (normalizedToolChoice) payload.tool_choice = normalizedToolChoice;
  const resolvedMaxCompletionTokens =
    max_completion_tokens ?? maxCompletionTokens;
  const resolvedMaxTokens = max_tokens ?? maxTokens;
  if (typeof resolvedMaxCompletionTokens === "number")
    payload.max_completion_tokens = resolvedMaxCompletionTokens;
  else if (typeof resolvedMaxTokens === "number")
    payload.max_tokens = resolvedMaxTokens;
  if (thinking) payload.thinking = thinking;
  if (reasoning) payload.reasoning = reasoning;
  const normalizedResponseFormat = normalizeResponseFormat({
    responseFormat,
    response_format,
    outputSchema,
    output_schema,
  });
  if (normalizedResponseFormat)
    payload.response_format = normalizedResponseFormat;

  const response = await fetchWithBackoff(
    resolveApiUrl(),
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
      },
      body: JSON.stringify(payload),
    },
    timeoutMs,
    async candidate => {
      try {
        const candidateBody = (await candidate.clone().json()) as InvokeResult;
        return candidateBody.error?.retry_able === true;
      } catch {
        return false;
      }
    }
  );
  const raw = await response.text();
  let body: InvokeResult | undefined;
  try {
    body = raw ? (JSON.parse(raw) as InvokeResult) : undefined;
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    const message =
      typeof body?.error?.message === "string"
        ? body.error.message
        : raw || response.statusText;
    throw new LlmError(`LLM invoke failed: ${response.status} ${message}`, {
      status: response.status,
      retryable: isTransientStatus(response.status),
    });
  }
  if (body?.error) {
    const message = body.error.message || "The AI service returned an error";
    throw new LlmError(`LLM invoke failed: ${message}`, {
      retryable: body.error.retry_able === true,
    });
  }
  if (!body) throw new LlmError("LLM invoke returned an empty response");
  return body;
}

export type ModelInfo = {
  id: string;
  object: string;
  created: number;
  owned_by: string;
  [key: string]: unknown;
};
export type ModelsResponse = {
  object: string;
  data: ModelInfo[];
  [key: string]: unknown;
};

export async function listLLMModels(): Promise<ModelsResponse> {
  assertApiKey();
  const response = await fetchWithBackoff(`${platformApiBase()}/v1/models`, {
    headers: { authorization: `Bearer ${ENV.forgeApiKey}` },
  });
  const raw = await response.text();
  let body: ModelsResponse | undefined;
  try {
    body = raw ? (JSON.parse(raw) as ModelsResponse) : undefined;
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    const message =
      typeof (body as unknown as { error?: { message?: string } } | undefined)
        ?.error?.message === "string"
        ? (body as unknown as { error: { message: string } }).error.message
        : raw || response.statusText;
    throw new LlmError(
      `List LLM models failed: ${response.status} ${message}`,
      { status: response.status, retryable: isTransientStatus(response.status) }
    );
  }
  if (!body) throw new LlmError("List LLM models returned an empty response");
  return body;
}
