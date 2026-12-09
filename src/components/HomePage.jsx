import { useEffect, useState } from "react";
import { Github, Linkedin } from "lucide-react";
import EliasHero from "./EliasHero.tsx";
import CountUp from "./CountUp.jsx";
import "../home.css";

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

const books = [
  {
    label: "A learning platform",
    title: "StudyAura",
    coverLines: ["Study", "Aura", "for all"],
    topics: ["Lovable", "Supabase", "ElevenLabs"],
    art: "sunrise",
    colors: { cover: "#d9ecc6", type: "#10150b", spine: "#c8fa5f" },
    chapter: "Project 01",
    chapterTitle: "Learning, made inviting",
    text: "A learning platform built with Lovable and Supabase, with ElevenLabs tools supporting its interactive learning experience.",
  },
  {
    label: "A C programming project",
    title: "AI Chat History Manager",
    coverLines: ["Chat", "history", "manager"],
    topics: ["C", "Linked lists", "Data structures"],
    art: "lamp",
    colors: { cover: "#d7e9f4", type: "#10171e", spine: "#82caff" },
    chapter: "Project 02",
    chapterTitle: "Find the thread that matters",
    text: "A chat management application that stores, organizes, and retrieves conversations with linked list data structures.",
  },
  {
    label: "A healthcare concept",
    title: "MedBand X1",
    coverLines: ["Care", "that keeps", "watch"],
    topics: ["IoT", "Health", "AI alerts"],
    art: "path",
    colors: { cover: "#f0dfc5", type: "#19150f", spine: "#ffd089" },
    chapter: "Project 03",
    chapterTitle: "A little more peace of mind",
    text: "A wearable healthcare concept pairing vital-sign monitoring with emergency response and AI-assisted alerts.",
  },
  {
    label: "A home for the work",
    title: "Personal Portfolio",
    coverLines: ["Making", "ideas work", "on screen"],
    topics: ["HTML", "CSS", "JavaScript", "EmailJS"],
    art: "days",
    colors: { cover: "#eddaeb", type: "#1b131d", spine: "#d8a2ce" },
    chapter: "Project 04",
    chapterTitle: "A home for the work",
    text: "A responsive website built with HTML, CSS, and JavaScript to present my work, with EmailJS supporting its contact form.",
  },
];

export default function HomePage({ profile }) {
  return (
    <div className="home-page">
      <EliasHero
        className="home-author-hero"
        motion={{ delays: { portrait: 1.75 } }}
        brand={{ name: "Kishore Barman", href: "#top" }}
        navLinks={{
          left: [
            { label: "Home", href: "#top", active: true },
            { label: "About", href: "#about" },
          ],
          right: [
            { label: "Projects", href: "#projects" },
            { label: "Hobbies", href: "#hobbies" },
          ],
        }}
        navCta={{ label: "Contact", href: "#contact" }}
        navStatus={{ label: "BCA Student", detail: "Open to internships" }}
        name={{ first: "Kishore", last: "Barman" }}
        intro={{
          roles: [
            "AI-Powered Full-Stack Developer",
            "AI-Driven Web Developer",
            "BCA Student & Builder",
          ],
          headline: [
            "Building thoughtful",
            "web experiences,",
            "one idea at a time.",
          ],
          description:
            "I’m an AI-Powered Full-Stack Developer who uses AI throughout my workflow to turn ideas into polished web experiences. I build with React, JavaScript, Node.js, and databases, combining modern development tools with AI to create useful, user-focused solutions.",
        }}
        portrait={{
          src: "/images/kishore-hero-transparent.png",
          width: 861,
          height: 861,
          alt: "Kishore Barman, a BCA student and AI-powered full-stack developer",
        }}
        books={books}
        bookCard={{
          href: "#projects",
          open: "Explore project",
          close: "Close and show the next project",
          folio: "01",
        }}
        letter={{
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
        }}
        socialLinks={[
          { label: "LinkedIn", href: profile.linkedin },
          { label: "GitHub", href: profile.github },
        ]}
      />
      <section
        className="home-profile-section"
        aria-labelledby="home-profile-title"
      >
        <div className="home-profile-copy">
          <p className="home-profile-kicker">
            ABOUT ME <i /> DEVELOPER IN PROGRESS
          </p>
          <h2 id="home-profile-title">
            Building useful things
            <br />
            <span>for the web.</span>
          </h2>
          <TypingRoles />
          <p className="home-profile-description">
            I’m an AI-Powered Full-Stack Developer who uses AI throughout my
            workflow to turn ideas into polished web experiences. I build with
            React, JavaScript, Node.js, and databases, combining modern
            development tools with AI to create useful, user-focused solutions.
          </p>
          <div className="home-profile-actions">
            <a className="home-profile-primary" href="#projects">
              ↗ <span>View Projects</span>
            </a>
            <a
              className="home-profile-secondary"
              href="/Kishore-Barman-Resume.pdf"
              download
            >
              ↓ <span>Resume</span>
            </a>
          </div>
          <div className="home-profile-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Github size={18} strokeWidth={2.1} aria-hidden="true" />
              <span>GitHub</span>
              <span className="home-profile-social-external" aria-hidden="true">↗</span>
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={18} strokeWidth={2.1} aria-hidden="true" />
              <span>LinkedIn</span>
              <span className="home-profile-social-external" aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="home-profile-stats" aria-label="Portfolio summary">
            <article>
              <CountUp value="7" />
              <span>Projects Built</span>
            </article>
            <article>
              <CountUp value="36" />
              <span>Certificates</span>
            </article>
            <article>
              <CountUp value="25+" />
              <span>Tech Skills</span>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
