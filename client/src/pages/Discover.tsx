import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Sparkles,
  LockKeyhole,
  Loader2,
  ChevronLeft,
} from "lucide-react";
import { QUESTIONS } from "@shared/career";
import SiteHeader from "@/components/SiteHeader";
import { useCareer } from "@/lib/career-store";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Discover() {
  const { profile, setProfile, setReport, storageAvailable } = useCareer();
  const [step, setStep] = useState(-1);
  const [, navigate] = useLocation();
  const review = trpc.career.review.useMutation({
    onSuccess: data => {
      setReport(data);
      navigate("/workspace?tab=review");
      toast.success("Your career review is ready.");
    },
  });
  const complete = profile.answers.filter(a => a.trim()).length;
  const question = step >= 0 && step < 10 ? QUESTIONS[step] : null;
  const update = (key: "name" | "goal" | "location" | "stage", value: string) =>
    setProfile(p => ({ ...p, [key]: value }));
  const setAnswer = (text: string) =>
    setProfile(p => ({
      ...p,
      answers: p.answers.map((a, i) => (i === step ? text : a)),
    }));
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);
  const start = () => {
    if (!profile.goal.trim() || !profile.location.trim()) {
      toast.error(
        "Add a career goal and your country or region so the guidance can be relevant."
      );
      return;
    }
    setStep(0);
  };
  const submit = () => {
    review.mutate({ profile });
  };
  return (
    <div className="discover-page">
      <SiteHeader />
      <main className="discovery-shell">
        <aside className="discovery-sidebar">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Back to possibilities
          </Link>
          <div className="eyebrow">THE SELF-DISCOVERY SESSION</div>
          <h2>
            It starts
            <br />
            with <em>you.</em>
          </h2>
          <p>
            There are no perfect answers.
            <br />
            Only honest ones.
          </p>
          <div className="discovery-progress">
            <div className="progress-label">
              <span>YOUR PROGRESS</span>
              <span>{complete}/10</span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${complete * 10}%` }} />
            </div>
          </div>
          <div className="question-nav">
            {QUESTIONS.map((q, i) => (
              <button
                key={q.title}
                disabled={step === -1 || review.isPending}
                onClick={() => setStep(i)}
                className={step === i ? "current" : ""}
              >
                <span>
                  {profile.answers[i].trim() ? (
                    <Check size={12} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                {
                  [
                    "What energizes you",
                    "What matters to you",
                    "Your natural strengths",
                    "Your kind of workday",
                    "Your curiosity",
                    "Your values",
                    "Your experience",
                    "Your real-world context",
                    "What holds you back",
                    "Your future, defined",
                  ][i]
                }
              </button>
            ))}
          </div>
          <small className="local-note">
            <LockKeyhole size={13} />{" "}
            {storageAvailable
              ? "Saved in this browser. No account needed."
              : "Storage unavailable. Keep this tab open."}
          </small>
        </aside>
        <section className="question-panel">
          {!storageAvailable && (
            <div className="storage-warning">
              <LockKeyhole size={16} />
              <p>
                This browser cannot save your answers. Keep this tab open until
                your review is ready, then download your plan.
              </p>
            </div>
          )}
          {step === -1 ? (
            <>
              <div className="panel-kicker">
                <Sparkles size={16} /> A LITTLE CONTEXT FIRST
              </div>
              <h1>
                Let’s make this
                <br />
                <em>personal.</em>
              </h1>
              <p className="panel-intro">
                Ten thoughtful questions will help your AI understand what
                motivates you. First, tell us where you’re starting and a goal
                you’re curious about.
              </p>
              <div className="context-form">
                <label>
                  Your name <span>optional</span>
                  <input
                    maxLength={80}
                    value={profile.name}
                    onChange={e => update("name", e.target.value)}
                    placeholder="What should we call you?"
                    autoComplete="given-name"
                  />
                </label>
                <label>
                  Where are you in your journey?
                  <select
                    value={profile.stage}
                    onChange={e => update("stage", e.target.value)}
                  >
                    <option>School student</option>
                    <option>Undergraduate student</option>
                    <option>Postgraduate student</option>
                    <option>Early-career professional</option>
                    <option>Exploring a career change</option>
                  </select>
                </label>
                <label>
                  Country or region
                  <input
                    maxLength={120}
                    value={profile.location}
                    onChange={e => update("location", e.target.value)}
                    placeholder="e.g. India, United Kingdom, California"
                  />
                </label>
                <label>
                  A career goal you want to explore
                  <input
                    maxLength={180}
                    value={profile.goal}
                    onChange={e => update("goal", e.target.value)}
                    placeholder="e.g. Software engineer, architect, entrepreneur"
                  />
                </label>
              </div>
              <p className="form-note">
                Not a commitment. Just a direction to explore.{" "}
                <Link href="/explore">
                  Need some ideas? <ArrowUpRight size={12} />
                </Link>
              </p>
              <button className="button button-dark" onClick={start}>
                Let’s discover your direction <ArrowRight size={18} />
              </button>
              {complete > 0 && (
                <p className="saved-notice">
                  Your {complete} saved answer{complete === 1 ? "" : "s"} will
                  still be here.
                </p>
              )}
            </>
          ) : question ? (
            <>
              <div className="panel-kicker">
                <span>QUESTION {String(step + 1).padStart(2, "0")}</span>
                <span>OF 10</span>
              </div>
              <h1 className="question-title">{question.title}</h1>
              <p className="panel-intro">{question.hint}</p>
              <label className="answer-label" htmlFor="discovery-answer">
                IN YOUR OWN WORDS
              </label>
              <textarea
                id="discovery-answer"
                className="discovery-answer"
                value={profile.answers[step]}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Take a moment. Be specific. A real example is a great place to start…"
                maxLength={3000}
                disabled={review.isPending}
              />
              <div className="answer-count">
                <span>Think about an example, not a “right” answer.</span>
                <span>{profile.answers[step].length}/3000</span>
              </div>
              <div className="thought-starters">
                <small>A FEW THOUGHT STARTERS</small>
                <div>
                  {question.suggestions.map(s => (
                    <button
                      key={s}
                      disabled={review.isPending}
                      onClick={() =>
                        setAnswer(
                          profile.answers[step]
                            ? `${profile.answers[step]}\n${s}: `
                            : `${s}: `
                        )
                      }
                    >
                      {s} <span>+</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="question-actions">
                <button
                  className="text-link"
                  disabled={review.isPending}
                  onClick={() => setStep(step - 1)}
                >
                  <ChevronLeft size={17} />{" "}
                  {step === 0 ? "Your context" : "Previous question"}
                </button>
                {step < 9 ? (
                  <button
                    className="button button-dark"
                    disabled={!profile.answers[step].trim()}
                    onClick={() => setStep(step + 1)}
                  >
                    Next question <ArrowRight size={18} />
                  </button>
                ) : (
                  <button
                    className="button button-orange"
                    disabled={complete < 10 || review.isPending}
                    onClick={submit}
                  >
                    {review.isPending ? (
                      <>
                        <Loader2 className="spin" size={17} /> Researching your
                        direction…
                      </>
                    ) : (
                      <>
                        Build my career review <Sparkles size={17} />
                      </>
                    )}
                  </button>
                )}
              </div>
              {step === 9 && complete < 10 && (
                <p className="error-note">
                  Answer all ten questions before creating your review. Use the
                  question list to revisit an empty answer.
                </p>
              )}
              {review.isPending && (
                <div className="research-loading" role="status">
                  <Sparkles size={20} />
                  <div>
                    <strong>
                      Connecting your answers to the bigger picture.
                    </strong>
                    <p>
                      Your AI is reviewing your goal, looking for relevant
                      sources, and building a practical roadmap. This may take
                      up to a minute or two. Your answers stay in this tab.
                    </p>
                  </div>
                </div>
              )}
              {review.error && (
                <div className="error-box" role="alert">
                  <strong>We couldn’t finish your review.</strong>
                  <p>{review.error.message}</p>
                  <span>
                    Your answers are still saved. Please try again when you’re
                    ready.
                  </span>
                </div>
              )}
              <p className="discovery-disclaimer">
                This is a reflective conversation, not a validated aptitude
                test. You’re always in charge of the decision.
              </p>
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}
