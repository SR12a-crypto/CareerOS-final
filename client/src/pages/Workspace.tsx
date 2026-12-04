import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Route,
  Compass,
  BookOpen,
  Download,
  Send,
  Globe,
  Check,
  Loader2,
  LockKeyhole,
  AlertCircle,
  RotateCcw,
  Trash2,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Streamdown } from "streamdown";
import type { CareerReport, CareerSource } from "@shared/career";
import SiteHeader from "@/components/SiteHeader";
import { useCareer } from "@/lib/career-store";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const tabs = [
  { id: "review", label: "Your direction", icon: Compass },
  { id: "roadmap", label: "10-year roadmap", icon: Route },
  { id: "coach", label: "AI career coach", icon: MessageCircle },
  { id: "resources", label: "Research & resources", icon: BookOpen },
];
function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return (u.protocol === "https:" || u.protocol === "http:") &&
      !u.username &&
      !u.password
      ? u.href
      : null;
  } catch {
    return null;
  }
}
function SourceList({ sources }: { sources: CareerSource[] }) {
  return (
    <div className="source-list">
      {sources.map((s, i) => {
        const href = safeUrl(s.url);
        return href ? (
          <a
            key={`${s.url}-${i}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="source-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <strong>{s.title}</strong>
              <p>{s.note}</p>
              <small>{new URL(href).hostname.replace(/^www\./, "")}</small>
            </div>
            <ArrowUpRight size={19} />
          </a>
        ) : null;
      })}
    </div>
  );
}
function exportReport(report: CareerReport) {
  const content = `# Your Career OS plan: ${report.goal}\n\n${report.headline}\n\n${report.summary}\n\n## Your interest patterns\n${report.interests.map(i => `### ${i.label}\n${i.reason}`).join("\n\n")}\n\n## Goal review\n${report.fit.verdict}\n\n### Why it may fit\n${report.fit.reasons.map(r => `- ${r}`).join("\n")}\n\n### Trade-offs to consider\n${report.fit.tradeoffs.map(r => `- ${r}`).join("\n")}\n\n### Try this before committing\n${report.fit.experiment}\n\n## Ten-year planning scenario\n${report.roadmap.map(m => `### ${m.period}: ${m.title}\n${m.description}\n\nSkills: ${m.skills.join(", ")}\n\n${m.actions.map(a => `- ${a}`).join("\n")}`).join("\n\n")}\n\n## Your next steps\n${report.nextSteps.map(s => `- ${s}`).join("\n")}\n\n## Sources\n${report.sources.map(s => `${s.title}: ${s.url}\n${s.note}`).join("\n\n")}\n\n${report.evidenceNote}\n\nCreated ${new Date(report.createdAt).toLocaleDateString()}\nThis is AI-generated guidance and a revisable planning scenario, not a prediction or guarantee. Recheck requirements with official local institutions.\n`;
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/markdown;charset=utf-8" })
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "my-career-os-plan.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast.success("Your plan has been downloaded.");
}
function EmptyPlan({ title, text }: { title: string; text: string }) {
  return (
    <div className="workspace-empty">
      <span className="empty-orbit">
        <Compass size={36} strokeWidth={1} />
      </span>
      <span className="eyebrow">YOUR NEXT CHAPTER STARTS WITH YOU</span>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link href="/discover" className="button button-orange">
        Start the 10 questions <ArrowUpRight size={18} />
      </Link>
      <Link href="/workspace?tab=coach" className="text-link">
        Or ask your AI a question first <ArrowRight size={15} />
      </Link>
    </div>
  );
}
export default function Workspace() {
  const { profile, report, clearData, reviewIsStale, storageAvailable } =
    useCareer();
  const [, navigate] = useLocation();
  const search = useSearch();
  const selected = new URLSearchParams(search).get("tab") || "review";
  const tab = [...tabs.map(t => t.id), "privacy"].includes(selected)
    ? selected
    : "review";
  const [confirmClear, setConfirmClear] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const complete = profile.answers.filter(a => a.trim()).length;
  return (
    <div className="workspace-page">
      <SiteHeader />
      <div className="workspace-shell">
        <aside className="workspace-sidebar">
          <div className="workspace-label">YOUR PERSONAL SPACE</div>
          <h2>
            {profile.name ? `${profile.name.split(" ")[0]}’s` : "Your"}
            <br />
            <em>next chapter.</em>
          </h2>
          <div className="workspace-profile">
            <span className="profile-orbit">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>
                {report?.goal || profile.goal || "A world of possibility"}
              </strong>
              <small>
                {report
                  ? "Your direction, taking shape"
                  : `${complete} of 10 reflections complete`}
              </small>
            </div>
          </div>
          <nav aria-label="Workspace navigation">
            {tabs.map(t => (
              <Link
                key={t.id}
                href={`/workspace?tab=${t.id}`}
                className={tab === t.id ? "selected" : ""}
              >
                <t.icon size={18} />
                <span>{t.label}</span>
                {t.id === "coach" && <span className="tiny-live" />}
              </Link>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <Link href="/discover">
              <RotateCcw size={15} /> Revisit your answers
            </Link>
            <button
              disabled={!report}
              onClick={() => report && exportReport(report)}
            >
              <Download size={15} /> Download my plan
            </button>
            <Link href="/workspace?tab=privacy">
              <LockKeyhole size={15} /> Your data & privacy
            </Link>
            <small>Clearer decisions. Still yours to make.</small>
          </div>
        </aside>
        <main className="workspace-content">
          {reviewIsStale && report && tab !== "privacy" && (
            <div className="stale-review-notice">
              <AlertCircle size={16} />
              <p>
                This saved review reflects an earlier version of your profile.
                Your goal or answers have changed.{" "}
                <Link href="/discover">
                  Revisit the questions and generate an updated review.
                </Link>
              </p>
            </div>
          )}
          {!storageAvailable && (
            <div className="storage-warning">
              <LockKeyhole size={16} />
              <p>
                This browser cannot save your progress. Keep this tab open and
                download your plan before leaving.
              </p>
            </div>
          )}
          {tab === "review" &&
            (report ? (
              <>
                <div className="workspace-heading">
                  <div>
                    <div className="eyebrow">
                      <span className="live-dot" /> YOUR DIRECTION, WITH REASONS
                    </div>
                    <h1>
                      A closer look at
                      <br />
                      <em>your possibility.</em>
                    </h1>
                  </div>
                  <button
                    className="icon-button download-button"
                    aria-label="Download your plan"
                    onClick={() => exportReport(report)}
                  >
                    <Download size={19} />
                  </button>
                </div>
                <div className="goal-banner">
                  <span className="goal-symbol">
                    <Compass size={30} strokeWidth={1} />
                  </span>
                  <div>
                    <small>THE GOAL YOU’RE EXPLORING</small>
                    <h2>{report.goal}</h2>
                  </div>
                  <span className="outline-tag">AI-GENERATED REVIEW</span>
                </div>
                <section className="report-summary">
                  <span className="section-label">THE BIG PICTURE</span>
                  <h2>{report.headline}</h2>
                  <p>{report.summary}</p>
                </section>
                <section className="interest-section">
                  <h3>What your answers tell us</h3>
                  <div className="interest-grid">
                    {report.interests.map((interest, i) => (
                      <div key={`${interest.label}-${i}`}>
                        <span>0{i + 1}</span>
                        <h4>{interest.label}</h4>
                        <p>{interest.reason}</p>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="fit-section">
                  <div className="section-label">DOES THE DIRECTION FIT?</div>
                  <h2>{report.fit.verdict}</h2>
                  <div className="fit-columns">
                    <div>
                      <h3>
                        <Check size={16} /> Why it may fit
                      </h3>
                      {report.fit.reasons.map((r, i) => (
                        <p key={i}>{r}</p>
                      ))}
                    </div>
                    <div>
                      <h3>
                        <AlertCircle size={16} /> The honest trade-offs
                      </h3>
                      {report.fit.tradeoffs.map((r, i) => (
                        <p key={i}>{r}</p>
                      ))}
                    </div>
                  </div>
                  <div className="experiment">
                    <Sparkles size={22} />
                    <div>
                      <span>BEFORE YOU COMMIT, TRY THIS</span>
                      <p>{report.fit.experiment}</p>
                    </div>
                  </div>
                </section>
                <div className="next-step-panel">
                  <div>
                    <span className="eyebrow">
                      DIRECTION IS A START. ACTION MAKES IT REAL.
                    </span>
                    <h2>
                      Your future, <em>one step closer.</em>
                    </h2>
                  </div>
                  <Link
                    className="button button-dark"
                    href="/workspace?tab=roadmap"
                  >
                    Open my roadmap <ArrowRight size={18} />
                  </Link>
                </div>
                <p className="evidence-note">{report.evidenceNote}</p>
              </>
            ) : (
              <EmptyPlan
                title="A direction with reasons. Not guesses."
                text="Reflect on ten deep questions, then get a personal review of your chosen career goal: why it may fit, the trade-offs, and what to try next."
              />
            ))}
          {tab === "roadmap" &&
            (report ? (
              <>
                <div className="workspace-heading">
                  <div>
                    <div className="eyebrow">
                      A LIVING PLAN, NOT A CRYSTAL BALL
                    </div>
                    <h1>
                      The big picture.
                      <br />
                      <em>Your next step.</em>
                    </h1>
                  </div>
                  <button
                    className="icon-button download-button"
                    aria-label="Download your roadmap"
                    onClick={() => exportReport(report)}
                  >
                    <Download size={19} />
                  </button>
                </div>
                <p className="workspace-intro">
                  Your ten-year planning scenario for{" "}
                  <strong>{report.goal}</strong>. These milestones are a
                  starting point. Revisit them as your interests, opportunities,
                  and circumstances change.
                </p>
                <div className="roadmap-list">
                  {report.roadmap.map((m, i) => (
                    <section key={m.period} className="roadmap-milestone">
                      <div className="milestone-marker">
                        <span>{String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <div className="milestone-body">
                        <span className="milestone-period">{m.period}</span>
                        <h2>{m.title}</h2>
                        <p>{m.description}</p>
                        <div className="skill-chips">
                          {m.skills.map(s => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                        <div className="milestone-actions">
                          {m.actions.map((a, j) => (
                            <p key={j}>
                              <ArrowUpRight size={15} />
                              {a}
                            </p>
                          ))}
                        </div>
                        <small className="review-reminder">
                          Review point: reassess fit, access, progress, and
                          requirements before moving on.
                        </small>
                      </div>
                    </section>
                  ))}
                </div>
                <section className="next-actions">
                  <div className="eyebrow">START WHERE YOU ARE</div>
                  <h2>
                    Your next <em>small moves.</em>
                  </h2>
                  <p className="checklist-note">
                    Tick things off in this session. Your downloaded plan keeps
                    the full list.
                  </p>
                  {report.nextSteps.map((s, i) => (
                    <button
                      className={checked.includes(s) ? "checked" : ""}
                      key={i}
                      onClick={() =>
                        setChecked(p =>
                          p.includes(s) ? p.filter(x => x !== s) : [...p, s]
                        )
                      }
                    >
                      <span>{checked.includes(s) && <Check size={13} />}</span>
                      {s}
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </section>
                <p className="evidence-note">
                  Long-range milestones are scenarios, not predictions.{" "}
                  {report.evidenceNote}
                </p>
              </>
            ) : (
              <EmptyPlan
                title="Ten years. Your own kind of progress."
                text="Your personal roadmap comes after the ten-question discovery session. It will connect your chosen goal to skills, experiences, learning resources, and practical milestones."
              />
            ))}
          {tab === "coach" && <Coach />}
          {tab === "resources" &&
            (report ? (
              <>
                <div className="workspace-heading">
                  <div>
                    <div className="eyebrow">
                      GOOD QUESTIONS DESERVE GOOD SOURCES
                    </div>
                    <h1>
                      Less speculation.
                      <br />
                      <em>More context.</em>
                    </h1>
                  </div>
                </div>
                <p className="workspace-intro">
                  Sources returned with your AI review of{" "}
                  <strong>{report.goal}</strong>. Check the original pages,
                  their dates, and the requirements where you want to work.
                </p>
                <div className="research-status">
                  <Globe size={19} />
                  <div>
                    <strong>The evidence behind your direction</strong>
                    <p>{report.evidenceNote}</p>
                  </div>
                </div>
                {report.sources.length ? (
                  <SourceList sources={report.sources} />
                ) : (
                  <div className="error-box">
                    No source links were returned with this review. Treat it as
                    reflective guidance and verify requirements independently.
                    You can ask the coach to research your specific question.
                  </div>
                )}
                <div className="resource-prompt">
                  <h2>Want to go a little deeper?</h2>
                  <p>
                    Ask the coach about entry requirements, learning options, or
                    a specific concern. Turn on research for up-to-date context.
                  </p>
                  <Link
                    href="/workspace?tab=coach"
                    className="button button-dark"
                  >
                    Ask a follow-up <ArrowUpRight size={18} />
                  </Link>
                </div>
                <p className="evidence-note">
                  Sources are provided by the AI’s research response, not
                  independently audited by Career OS. Regulations, fees, entry
                  rules, and job markets can change. Verify important decisions
                  with official institutions or a qualified adviser.
                </p>
              </>
            ) : (
              <EmptyPlan
                title="A stronger foundation for your decisions."
                text="Complete your discovery session to see the source links behind your personal career review. Or ask the AI coach to research a specific career question now."
              />
            ))}
          {tab === "privacy" && (
            <>
              <div className="workspace-heading">
                <div>
                  <div className="eyebrow">YOUR STORY. YOUR CONTROL.</div>
                  <h1>
                    A little clarity
                    <br />
                    <em>about your data.</em>
                  </h1>
                </div>
              </div>
              <div className="privacy-content">
                <h2>Saved on this device</h2>
                <p>
                  Your name (if provided), stage, region, goal, ten answers, and
                  generated review are saved in this browser’s local storage.
                  There’s no account or cross-device sync. Anyone who uses the
                  same browser profile may be able to see them.
                </p>
                <h2>What goes to the AI</h2>
                <p>
                  When you request a review, your profile and ten answers are
                  sent to the server-side AI provider to generate the result.
                  When you chat, your current profile and recent conversation
                  are sent. With research enabled, the AI may search for
                  relevant public information. Chat is held in this session’s
                  memory, not saved as a local chat history.
                </p>
                <p>
                  Avoid sharing passwords, identity documents, contact details,
                  sensitive medical information, or other information you don’t
                  want processed. Provider request logs may follow the hosting
                  and AI service’s own retention policies. Clearing this browser
                  does not erase service-side logs.
                </p>
                <h2>Guidance, not guarantees</h2>
                <p>
                  Career OS is an AI-guided reflection and planning tool, not a
                  validated aptitude test or a substitute for a qualified career
                  adviser. It cannot predict your next ten years. Review costs,
                  credentials, licensing, and admissions directly with official
                  local institutions.
                </p>
                <div className="delete-panel">
                  <div>
                    <h3>Start with a clean page</h3>
                    <p>
                      Remove your saved profile and report from this browser.
                      Download your plan first if you want to keep a copy.
                    </p>
                  </div>
                  {!confirmClear ? (
                    <button
                      className="button button-outline"
                      onClick={() => setConfirmClear(true)}
                    >
                      <Trash2 size={16} /> Clear local data
                    </button>
                  ) : (
                    <div className="confirm-clear">
                      <strong>
                        Remove this browser’s saved profile and review?
                      </strong>
                      <div>
                        <button
                          className="button button-outline"
                          onClick={() => setConfirmClear(false)}
                        >
                          Keep my data
                        </button>
                        <button
                          className="button button-orange"
                          onClick={() => {
                            clearData();
                            navigate("/");
                            toast.success(
                              "Your saved local data has been cleared."
                            );
                          }}
                        >
                          Yes, clear local data
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

type ChatTurn = {
  role: "user" | "assistant";
  content: string;
  sources?: CareerSource[];
};
function Coach() {
  const { profile } = useCareer();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [research, setResearch] = useState(true);
  const [failedInput, setFailedInput] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const chat = trpc.career.chat.useMutation();
  useEffect(() => {
    if (messages.length)
      bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, chat.isPending]);
  async function send(text: string, retry = false) {
    if (!text.trim() || chat.isPending) return;
    const past = retry
      ? messages.filter((_, i) => i !== messages.length - 1)
      : messages;
    const next: ChatTurn[] = [...past, { role: "user", content: text.trim() }];
    setMessages(next);
    setFailedInput(null);
    setInput("");
    try {
      const result = await chat.mutateAsync({
        profile:
          profile.goal || profile.answers.some(a => a.trim()) ? profile : null,
        history: next
          .slice(-13)
          .map(m => ({ role: m.role, content: m.content.slice(0, 5000) })),
        webResearch: research,
      });
      setMessages([
        ...next,
        { role: "assistant", content: result.text, sources: result.sources },
      ]);
    } catch {
      setFailedInput(text.trim());
      setInput(text);
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(input, Boolean(failedInput && input.trim() === failedInput));
  };
  return (
    <section className="coach-workspace">
      <div className="coach-workspace-header">
        <div>
          <span className="eyebrow">
            <span className="live-dot" /> YOUR AI CAREER COMPANION
          </span>
          <h1>
            A sounding board.
            <br />
            <em>Not a crystal ball.</em>
          </h1>
        </div>
        <button
          className="icon-button"
          title="Start a new conversation"
          aria-label="Start a new conversation"
          disabled={chat.isPending || !messages.length}
          onClick={() => {
            setMessages([]);
            setFailedInput(null);
            setInput("");
            chat.reset();
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>
      <p className="workspace-intro">
        Ask what’s on your mind. We’ll look at the reasons, the trade-offs, and
        one useful next step.
      </p>
      <div className="chat-conversation" aria-live="polite">
        {messages.length === 0 ? (
          <div className="coach-greeting">
            <span className="coach-greeting-icon">
              <Sparkles size={26} strokeWidth={1.2} />
            </span>
            <h2>
              {profile.name
                ? `Hey ${profile.name.split(" ")[0]}.`
                : "Hey, future you."}
              <br />
              What are you <em>curious about?</em>
            </h2>
            <p>
              {profile.goal
                ? `We can explore ${profile.goal}, compare another direction, or figure out a small next step.`
                : "You don’t need a perfectly formed plan. A question is a great start."}
            </p>
            <div className="chat-starters">
              {[
                "I have too many interests. How do I choose?",
                profile.goal
                  ? `Is ${profile.goal} a good fit for me?`
                  : "How can I find work that feels meaningful?",
                "What’s one small step I can take this week?",
              ].map(s => (
                <button key={s} onClick={() => send(s)}>
                  {s}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`chat-message ${m.role}`}>
              <span className="chat-avatar">
                {m.role === "assistant" ? (
                  <Sparkles size={16} />
                ) : (
                  (profile.name?.[0] || "Y").toUpperCase()
                )}
              </span>
              <div className="chat-message-body">
                <span className="chat-speaker">
                  {m.role === "assistant" ? "YOUR CAREER COMPANION" : "YOU"}
                </span>
                <div className="markdown-content">
                  <Streamdown>{m.content}</Streamdown>
                </div>
                {m.sources && m.sources.length > 0 && (
                  <details className="chat-sources">
                    <summary>
                      <Globe size={12} /> {m.sources.length} source
                      {m.sources.length === 1 ? "" : "s"}
                    </summary>
                    <SourceList sources={m.sources} />
                  </details>
                )}
              </div>
            </div>
          ))
        )}
        {chat.isPending && (
          <div className="chat-message assistant">
            <span className="chat-avatar">
              <Sparkles size={16} />
            </span>
            <div className="thinking">
              <span />
              <span />
              <span />
              <small>
                {research
                  ? "Thinking, with research enabled…"
                  : "Thinking it through…"}
              </small>
            </div>
          </div>
        )}
        {chat.error && (
          <div className="chat-error" role="alert">
            <AlertCircle size={18} />
            <div>
              <strong>Your message couldn’t be answered.</strong>
              <p>{chat.error.message}</p>
              <button
                onClick={() => failedInput && send(failedInput, true)}
                disabled={chat.isPending}
              >
                Try this message again <RotateCcw size={12} />
              </button>
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>
      <form className="chat-composer" onSubmit={submit}>
        <textarea
          aria-label="Ask your career coach"
          placeholder="A big question. A small doubt. Start anywhere…"
          value={input}
          onChange={e => setInput(e.target.value)}
          maxLength={5000}
          rows={2}
          disabled={chat.isPending}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (input.trim())
                send(
                  input,
                  Boolean(failedInput && input.trim() === failedInput)
                );
            }
          }}
        />
        <div className="composer-bottom">
          <button
            type="button"
            className={research ? "research-toggle enabled" : "research-toggle"}
            aria-pressed={research}
            onClick={() => setResearch(!research)}
            disabled={chat.isPending}
          >
            <Globe size={13} /> Research {research ? "enabled" : "off"}
            <span />
          </button>
          <span className="composer-hint">Enter to send</span>
          <button
            className="send-button"
            aria-label="Send message"
            type="submit"
            disabled={!input.trim() || chat.isPending}
          >
            {chat.isPending ? (
              <Loader2 className="spin" size={18} />
            ) : (
              <ArrowUpRight size={21} />
            )}
          </button>
        </div>
      </form>
      <p className="chat-disclaimer">
        AI can be wrong. Verify important requirements with official sources.
        Your direction is always your decision.
      </p>
    </section>
  );
}
