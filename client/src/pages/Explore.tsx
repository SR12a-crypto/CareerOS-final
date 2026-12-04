import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowUpRight,
  Search,
  Code2,
  Palette,
  HeartPulse,
  TrendingUp,
  FlaskConical,
  GraduationCap,
  Scale,
  Leaf,
  X,
} from "lucide-react";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { useCareer } from "@/lib/career-store";

const careers = [
  {
    title: "Software engineer",
    group: "Technology",
    tags: ["Problem-solving", "Building", "Systems"],
    description:
      "Turn complex problems into useful tools. Explore how code can make someone’s everyday life a little better.",
    icon: Code2,
    color: "sage",
    motif: "code",
    question: "Do you enjoy figuring out how things work?",
  },
  {
    title: "Product designer",
    group: "Creative",
    tags: ["Empathy", "Visual thinking", "Creativity"],
    description:
      "Connect what people need with what technology can do. Shape experiences that feel thoughtful and intuitive.",
    icon: Palette,
    color: "peach",
    motif: "design",
    question: "Do you notice the details other people miss?",
  },
  {
    title: "Healthcare professional",
    group: "People & impact",
    tags: ["Care", "Science", "Responsibility"],
    description:
      "Help people live healthier lives. Investigate the different clinical, research, and care roles within healthcare.",
    icon: HeartPulse,
    color: "lilac",
    motif: "health",
    question: "Does helping someone feel like meaningful work?",
  },
  {
    title: "Entrepreneur",
    group: "Business",
    tags: ["Initiative", "Experimentation", "Leadership"],
    description:
      "Find a problem worth solving and build something around it. Learn whether uncertainty energizes or drains you.",
    icon: TrendingUp,
    color: "yellow",
    motif: "business",
    question: "Do you turn ‘what if’ into ‘let’s try’?",
  },
  {
    title: "Research scientist",
    group: "Technology",
    tags: ["Curiosity", "Analysis", "Patience"],
    description:
      "Follow a question further. Design experiments, examine evidence, and uncover a little more about how the world works.",
    icon: FlaskConical,
    color: "blue",
    motif: "science",
    question: "Do you want to know why, not just what?",
  },
  {
    title: "Educator",
    group: "People & impact",
    tags: ["Communication", "Mentoring", "Creativity"],
    description:
      "Help someone see what they’re capable of. Explore how teaching, coaching, and learning design can create change.",
    icon: GraduationCap,
    color: "sage",
    motif: "education",
    question: "Do you love making a hard idea make sense?",
  },
  {
    title: "Legal professional",
    group: "People & impact",
    tags: ["Reasoning", "Advocacy", "Detail"],
    description:
      "Bring careful thinking to real-world decisions. Explore advocacy, legal research, and the practice requirements in your region.",
    icon: Scale,
    color: "peach",
    motif: "law",
    question: "Do you enjoy looking at both sides of a question?",
  },
  {
    title: "Environmental specialist",
    group: "People & impact",
    tags: ["Sustainability", "Research", "Systems"],
    description:
      "Work on the relationship between people and the planet. Explore fieldwork, environmental science, or policy pathways.",
    icon: Leaf,
    color: "lilac",
    motif: "environment",
    question: "What would you like to leave better than you found it?",
  },
];
export default function Explore() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All possibilities");
  const { profile, setProfile } = useCareer();
  const [, navigate] = useLocation();
  const matches = useMemo(
    () =>
      careers.filter(
        c =>
          (filter === "All possibilities" || c.group === filter) &&
          `${c.title} ${c.description} ${c.tags.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [query, filter]
  );
  const choose = (title: string) => {
    setProfile(p => ({ ...p, goal: title }));
    navigate("/discover");
  };
  return (
    <div>
      <SiteHeader />
      <main className="explore-main">
        <div className="explore-top">
          <div className="eyebrow">
            <span className="live-dot" /> A STARTING POINT, NOT A BOX
          </div>
          <h1>
            So many ways
            <br />
            to <em>be you.</em>
          </h1>
          <p>
            You don’t have to know your calling.
            <br />
            Just notice what makes you curious.
          </p>
          <span className="explore-decor" aria-hidden="true">
            ✳
          </span>
        </div>
        <div className="explore-toolbar">
          <div
            className="explore-filters"
            role="group"
            aria-label="Filter careers"
          >
            {[
              "All possibilities",
              "Technology",
              "Creative",
              "Business",
              "People & impact",
            ].map(f => (
              <button
                className={filter === f ? "selected" : ""}
                onClick={() => setFilter(f)}
                key={f}
              >
                {f}
              </button>
            ))}
          </div>
          <label className="search-box">
            <Search size={17} />
            <input
              aria-label="Search careers"
              placeholder="Follow your curiosity…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={14} />
              </button>
            )}
          </label>
        </div>
        <div className="explore-count">
          <span>
            {matches.length} POSSIBILIT{matches.length === 1 ? "Y" : "IES"} TO
            EXPLORE
          </span>
          <span>INTEREST-LED, NOT RANKED.</span>
        </div>
        <div className="career-grid">
          {matches.map((c, i) => (
            <button
              className="explore-card"
              key={c.title}
              onClick={() => choose(c.title)}
            >
              <div className={`career-art ${c.color} motif-${c.motif}`}>
                <div className="art-orbit" />
                <div className="art-orbit second" />
                <span className="art-main">
                  <c.icon size={58} strokeWidth={1} />
                </span>
                <span className="art-dot" />
                <span className="art-index">
                  PATH {String(careers.indexOf(c) + 1).padStart(2, "0")}
                </span>
                <span className="art-arrow">
                  <ArrowUpRight size={22} />
                </span>
              </div>
              <div className="career-card-content">
                <small>{c.group.toUpperCase()}</small>
                <h2>{c.title}</h2>
                <p>{c.description}</p>
                <div className="career-tags">
                  {c.tags.map(t => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <div className="career-question">
                  {c.question} <ArrowUpRight size={17} />
                </div>
              </div>
            </button>
          ))}
        </div>
        {matches.length === 0 && (
          <div className="empty-state">
            <Search size={30} />
            <h2>No exact match. Still plenty of possibility.</h2>
            <p>
              Try another search, or explore any career goal in your discovery
              session.
            </p>
            <button
              className="button button-dark"
              onClick={() => {
                setQuery("");
                setFilter("All possibilities");
              }}
            >
              Clear filters <X size={15} />
            </button>
          </div>
        )}
        <section className="custom-goal">
          <div>
            <div className="eyebrow">
              YOUR PATH DOESN’T HAVE TO BE ON A LIST.
            </div>
            <h2>
              Something else <em>in mind?</em>
            </h2>
            <p>
              Bring your own goal. We’ll help you ask better questions about it.
            </p>
          </div>
          <button
            className="button button-dark"
            onClick={() => {
              setProfile(p => ({ ...p, goal: "" }));
              navigate("/discover");
            }}
          >
            Explore my own goal <ArrowUpRight size={18} />
          </button>
        </section>
        <p className="explore-footnote">
          These are starting points for reflection, not recommendations or a
          complete career directory. Your AI review will explore your specific
          goal and local requirements.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
