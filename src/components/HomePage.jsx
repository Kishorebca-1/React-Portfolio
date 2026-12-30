import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Download, Github, Linkedin } from "lucide-react";
import LanyardBadge from "./ui/lanyard-badge";
import HeroInkSplash from "./ui/HeroInkSplash";
import { EliasLetter } from "./EliasHero.tsx";
import CountUp from "./CountUp.jsx";
import "../home.css";
import "./home-unified-hero.css";

const TYPED_ROLES = [
  "AI-Powered Full-Stack Developer.",
  "AI-Driven Web Developer.",
  "AI-Assisted React Developer.",
  "BCA Student & Builder.",
];

function TypingRoles() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const current = TYPED_ROLES[roleIndex];

    let delay = deleting ? 38 : 72;
    if (!deleting && charCount === current.length) {
      delay = 1650;
    } else if (deleting && charCount === 0) {
      delay = 320;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting) {
        setDeleting(true);
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIndex((i) => (i + 1) % TYPED_ROLES.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, roleIndex, reduced]);

  const displayed = reduced
    ? TYPED_ROLES[0]
    : TYPED_ROLES[roleIndex].slice(0, charCount);

  return (
    <p className="home-typing-line" aria-live="polite">
      <span className="home-typing-prefix">I&apos;m a</span>{" "}
      <span className="home-typing-text">{displayed}</span>
      {!reduced && <span className="home-typing-caret" aria-hidden="true" />}
    </p>
  );
}

const HERO_LETTER = {
  eyebrow: "A note to my future self",
  greeting: "Dear future me,",
  stamp: "Keep building",
  postmark: "In progress",
  seal: "KB",
  sealing: "Written with curiosity",
  counter: "Note",
  messages: [
    "I will keep learning the foundations, one practical project at a time.",
    "I will make room for small ideas and finish what I begin.",
    "I will build technology that feels clear, useful, and human.",
    "I will ask better questions and share what I discover.",
  ],
};

export default function HomePage({
  profile = {},
  onNavigate,
  resumeUrl = "/Kishore-Barman-Resume.pdf",
}) {
  const [splashOpened, setSplashOpened] = useState(false);
  const handleSplashOpen = useCallback(() => setSplashOpened(true), []);

  const handleProjectsClick = (event) => {
    if (typeof onNavigate === "function") {
      event.preventDefault();
      onNavigate("projects");
    }
  };

  return (
    <div id="home" className="home-page home-unified-hero">
      <HeroInkSplash onOpen={handleSplashOpen} />
      <section className="home-hero-stage" aria-labelledby="home-profile-title">
        <div className="home-hero-bg-glow" aria-hidden="true" />

        <div className="home-hero-grid">
          <div className="home-hero-content">
            <div className="home-hero-kicker-row">
              <span className="home-hero-brand-pill">Kishore.dev</span>
              <span className="home-hero-status-pill">
                <span className="home-action-kicker-dot" aria-hidden="true" />
                <span>BCA Student &amp; Builder</span>
              </span>
            </div>

            <p className="home-hero-eyebrow">KISHORE BARMAN</p>

            <h1 id="home-profile-title" className="home-hero-title">
              Building useful things{" "}
              <span className="home-hero-title-accent">for the web.</span>
            </h1>

            <TypingRoles />

            <p className="home-hero-pitch">
              I&apos;m an AI-Powered Full-Stack Developer who uses AI throughout
              my workflow to turn ideas into polished web experiences. I build
              with React, JavaScript, Node.js, and databases, combining modern
              development tools with AI to create useful, user-focused
              solutions.
            </p>

            <div className="home-cta-row">
              <a
                className="home-cta-primary"
                href="#projects"
                onClick={handleProjectsClick}
              >
                <span>View Projects</span>
                <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <a className="home-cta-ghost" href={resumeUrl} download>
                <Download size={15} strokeWidth={2.1} aria-hidden="true" />
                <span>Resume</span>
              </a>
              {profile.github && (
                <a
                  className="home-cta-icon"
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <Github size={17} strokeWidth={2.1} aria-hidden="true" />
                </a>
              )}
              {profile.linkedin && (
                <a
                  className="home-cta-icon"
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <Linkedin size={17} strokeWidth={2.1} aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="home-stat-strip" aria-label="Portfolio summary">
              <div className="home-stat-item">
                <CountUp value="7" />
                <span className="home-stat-label">Projects Built</span>
              </div>
              <div className="home-stat-item">
                <CountUp value="36" />
                <span className="home-stat-label">Certificates</span>
              </div>
              <div className="home-stat-item">
                <CountUp value="25+" />
                <span className="home-stat-label">Tech Skills</span>
              </div>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-lanyard">
              <LanyardBadge
                height="clamp(410px, 58svh, 520px)"
                cardWidth={220}
                name="Kishore Barman"
                role="BCA Student & Builder"
                strapText="building for the web"
                strapLabel="KISHORE.DEV"
                strapColor="#111622"
                inkColor="#b4ff39"
                cardColor="#141923"
              front={
                <div className="lanyard-card-face lanyard-card-front">
                  <div className="lanyard-card-header">
                    <span className="lanyard-card-brand">Kishore.dev</span>
                    <span className="lanyard-card-badge">2026</span>
                  </div>
                  <div className="lanyard-avatar-wrap">
                    <img
                      src="/images/kishore-hero-transparent.png"
                      alt="Kishore Barman"
                      className="lanyard-avatar-img"
                      draggable={false}
                    />
                  </div>
                  <div className="lanyard-card-identity">
                    <strong className="lanyard-card-name">KISHORE BARMAN</strong>
                    <span className="lanyard-card-role">
                      BCA Student &amp; Builder
                    </span>
                  </div>
                  <div className="lanyard-card-footer">
                    <span className="lanyard-status-dot" aria-hidden="true" />
                    <span>Open to internships</span>
                  </div>
                </div>
              }
              back={
                <div className="lanyard-card-face lanyard-card-back">
                  <div className="lanyard-card-header">
                    <span className="lanyard-card-brand">ID // KB-01</span>
                    <span className="lanyard-card-badge">DEV</span>
                  </div>
                  <p className="lanyard-back-quote">
                    &ldquo;Keep learning the foundations, one practical project
                    at a time.&rdquo;
                  </p>
                  <div className="lanyard-back-meta">
                    <div>
                      <span className="lanyard-meta-label">FOCUS</span>
                      <span className="lanyard-meta-value">
                        React • Node • AI
                      </span>
                    </div>
                    <div>
                      <span className="lanyard-meta-label">PROJECTS</span>
                      <span className="lanyard-meta-value">7 Built</span>
                    </div>
                  </div>
                  <div className="lanyard-back-hint">
                    Drag to swing • Click to flip
                  </div>
                </div>
              }
              />
            </div>

            <div className="home-hero-letter-wrap">
              <EliasLetter
                letter={HERO_LETTER}
                started={splashOpened}
                className="home-hero-letter"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
