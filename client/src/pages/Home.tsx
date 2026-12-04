import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Sparkles,
  Compass,
  Circle,
  Brain,
  Code2,
  Palette,
  HeartPulse,
  Plus,
  Check,
  MoveUpRight,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { useCareer } from "@/lib/career-store";
const CareerUniverse = lazy(() => import("@/components/CareerUniverse"));

const nodes = [
  {
    name: "Technology",
    goal: "Software engineer",
    icon: Code2,
    className: "node-tech",
    label: "BUILD WHAT'S NEXT",
  },
  {
    name: "Design",
    goal: "Product designer",
    icon: Palette,
    className: "node-design",
    label: "MAKE IDEAS REAL",
  },
  {
    name: "Healthcare",
    goal: "Healthcare professional",
    icon: HeartPulse,
    className: "node-health",
    label: "MAKE A DIFFERENCE",
  },
  {
    name: "Business",
    goal: "Entrepreneur",
    icon: Brain,
    className: "node-business",
    label: "THINK BIGGER",
  },
];
export default function Home() {
  const [hovered, setHovered] = useState<string | null>(null);
  const { setProfile } = useCareer();
  const [, navigate] = useLocation();
  const exploreNode = (goal: string) => {
    setProfile(p => ({ ...p, goal }));
    navigate("/explore");
  };
  return (
    <div className="home-page">
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" /> YOUR FUTURE. NOT A TEMPLATE.
            </div>
            <h1>
              A future that
              <br />
              feels like <em>you.</em>
            </h1>
            <p className="hero-description">
              Not sure what comes next? Start with yourself.
              <br className="desktop-break" /> Meet the AI career companion that
              connects
              <br className="desktop-break" /> who you are to who you could
              become.
            </p>
            <div className="hero-actions">
              <Link href="/discover" className="button button-orange">
                Find my direction <ArrowUpRight size={20} />
              </Link>
              <Link href="/workspace?tab=coach" className="text-link">
                Meet your AI{" "}
                <span className="circle-arrow">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>
            <p className="hero-micro">
              <span className="micro-stars">
                <Sparkles size={14} />
              </span>{" "}
              10 thoughtful questions. A clearer next chapter.
            </p>
            <div className="hero-index">
              <span>LESS GUESSWORK.</span>
              <span>MORE YOU.</span>
              <div className="mini-line" />
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-kicker">
              <span>THE POSSIBILITY ENGINE</span>
              <span>01 — ∞</span>
            </div>
            <div className="universe-wrap">
              <Suspense fallback={<div className="universe-fallback" />}>
                <CareerUniverse />
              </Suspense>
            </div>
            <div className="center-node">
              <span className="tiny-plus">+</span>
              <div>
                YOU<span>THE STARTING POINT</span>
              </div>
            </div>
            {nodes.map(node => (
              <button
                key={node.name}
                className={`career-node ${node.className} ${hovered === node.name ? "node-hovered" : ""}`}
                onMouseEnter={() => setHovered(node.name)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(node.name)}
                onBlur={() => setHovered(null)}
                onClick={() => exploreNode(node.goal)}
              >
                <span className="node-icon">
                  <node.icon size={18} strokeWidth={1.4} />
                </span>
                <span className="node-name">
                  {node.name}
                  <small>
                    {hovered === node.name
                      ? "EXPLORE THIS POSSIBILITY ↗"
                      : node.label}
                  </small>
                </span>
              </button>
            ))}
            <span className="orbital-cross cross-one">+</span>
            <span className="orbital-cross cross-two">+</span>
            <div className="visual-caption">
              <span className="caption-dot" /> MANY POSSIBILITIES. YOUR OWN
              PATH.
              <span className="visual-drag">
                Move to explore <MoveUpRight size={13} />
              </span>
            </div>
          </div>
        </section>
        <section className="journey-strip" aria-label="Your career journey">
          <div>
            <span className="step-number">01</span>
            <span>
              Understand yourself<small>Go deeper than your grades.</small>
            </span>
            <Compass size={25} strokeWidth={1.2} />
          </div>
          <div>
            <span className="step-number">02</span>
            <span>
              Explore the possible<small>Find the paths that fit you.</small>
            </span>
            <Circle size={25} strokeWidth={1.2} />
          </div>
          <div>
            <span className="step-number">03</span>
            <span>
              Make it a plan<small>Your next 10 years, with intention.</small>
            </span>
            <ArrowUpRight size={27} strokeWidth={1.2} />
          </div>
        </section>
        <section className="how-section" id="how-it-works">
          <div className="section-label">
            A DIFFERENT KIND OF CAREER GUIDANCE <span>↓</span>
          </div>
          <div className="how-layout">
            <div>
              <h2>
                More than a quiz.
                <br />A conversation with
                <br />
                <em>your future.</em>
              </h2>
              <p>
                You’re more than a score or a job title. Career OS makes space
                for your curiosity, your ambitions, and the things you haven’t
                figured out yet.
              </p>
              <Link href="/discover" className="text-link">
                Let’s start with you{" "}
                <span className="circle-arrow">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>
            <div className="how-steps">
              {[
                [
                  "01",
                  "Ten questions. The real you.",
                  "Explore what gives you energy, how you like to work, and what you want your life to look like.",
                ],
                [
                  "02",
                  "An AI that asks why.",
                  "Get reasons, not just recommendations. Understand the fit, the trade-offs, and the questions still worth asking.",
                ],
                [
                  "03",
                  "A direction you can act on.",
                  "Turn a chosen goal into skills, experiences, and next steps. Revisit the plan as you learn and grow.",
                ],
              ].map(([n, title, text]) => (
                <div className="how-step" key={n}>
                  <span>{n}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                  <Plus size={17} />
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="coach-section">
          <div className="coach-left">
            <div className="eyebrow light">
              <span className="live-dot" /> IN YOUR CORNER, NOT IN YOUR WAY
            </div>
            <h2>
              Big questions.
              <br />
              <em>A little clarity.</em>
            </h2>
            <p>
              “Is this actually right for me?”
              <br />
              “What should I learn first?”
              <br />
              “What if I change my mind?”
            </p>
            <Link href="/workspace?tab=coach" className="button button-cream">
              Ask your AI coach <ArrowUpRight size={19} />
            </Link>
            <span className="coach-disclaimer">
              Thoughtful guidance. Your decisions.
            </span>
          </div>
          <div className="chat-preview">
            <div className="preview-header">
              <span className="ai-symbol">
                <Sparkles size={18} />
              </span>
              <div>
                Your career companion<small>Built around your questions</small>
              </div>
              <span className="preview-online" />
            </div>
            <div className="preview-user">
              I like solving problems, but I also love design. Do I have to
              choose?
            </div>
            <div className="preview-ai">
              <span className="ai-symbol small">
                <Sparkles size={14} />
              </span>
              <div>
                You don’t have to put yourself in one box.
                <p>
                  Product design and creative technology are two directions
                  worth exploring. The useful question is: which kind of work
                  keeps you curious?
                </p>
                <div className="preview-tags">
                  <span>Explore the overlap</span>
                  <span>
                    Try a small project <ArrowUpRight size={11} />
                  </span>
                </div>
              </div>
            </div>
            <Link href="/workspace?tab=coach" className="preview-input">
              Ask the question on your mind…{" "}
              <span>
                <ArrowUpRight size={16} />
              </span>
            </Link>
            <small className="example-label">
              AN EXAMPLE CONVERSATION — YOURS WILL BE PERSONAL.
            </small>
          </div>
        </section>
        <section className="roadmap-teaser">
          <div className="roadmap-head">
            <div>
              <div className="section-label">THINK LONG TERM. START SMALL.</div>
              <h2>
                Ten years of possibility.
                <br />
                <em>One next step.</em>
              </h2>
            </div>
            <div>
              <p>
                From your first experiment to your own definition of success. A
                living roadmap, not a crystal ball.
              </p>
              <Link href="/workspace?tab=roadmap" className="text-link">
                See how your roadmap works <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
          <div className="timeline-preview">
            {[
              ["YEAR 01", "Find your footing", "Explore. Learn. Try."],
              [
                "YEARS 02—03",
                "Build your foundation",
                "Skills meet experience.",
              ],
              ["YEARS 04—06", "Make your mark", "Grow into your work."],
              ["YEARS 07—10", "Define your next", "Lead. Deepen. Reimagine."],
            ].map(([year, title, text], i) => (
              <div key={year}>
                <div className="timeline-dot">
                  <span>{i === 0 ? <Check size={13} /> : i + 1}</span>
                  <div />
                </div>
                <small>{year}</small>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <p className="planning-note">
            An illustrative journey. Your personal plan will adapt to your goal,
            context, and answers.
          </p>
        </section>
        <section className="closing-section">
          <span className="closing-plus">✳</span>
          <div>
            <span className="eyebrow">YOU DON’T NEED ALL THE ANSWERS YET.</span>
            <h2>
              Just a place <em>to start.</em>
            </h2>
          </div>
          <Link href="/discover" className="button button-dark">
            Find my direction <ArrowUpRight size={20} />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
