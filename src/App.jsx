import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  AtSign,
  Award,
  BriefcaseBusiness,
  Check,
  Code2,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Send,
  Sparkles,
  ArrowUp,
  X,
} from "lucide-react";
import { Button } from "./components/ui/button.jsx";
const HomePage = lazy(() => import("./components/HomePage.jsx"));
import TumbleDeckShowcase from "./components/TumbleDeckShowcase.tsx";
import GlassFolder from "./components/GlassFolder.tsx";
import PendulumWipeHero from "./components/PendulumWipeHero.tsx";
import FrostedFolderLookbook from "./components/FrostedFolderLookbook.tsx";
const GlassCube = lazy(() => import("./components/GlassCube.tsx"));
import CertificatesSection from "./components/CertificatesSection.tsx";
import CountUp from "./components/CountUp.jsx";

const profile = {
  email: "kishore.barman.dev@gmail.com",
  github: "https://github.com/Kishorebca-1",
  linkedin: "https://www.linkedin.com/in/kishore-barman-dev",
  location: "West Bengal, India",
};
const openContactIntro = () => {
  window.dispatchEvent(new Event("portfolio:open-contact-intro"));
};
const scrollToSection = (target, { showContactIntro = false } = {}) => {
  if (showContactIntro) openContactIntro();
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.setTimeout(() => {
    document.querySelector(target)?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, 80);
};
const projects = [
  {
    n: "01",
    name: "StudyAura",
    previewKey: "studyaura",
    type: "Learning platform",
    badge: "Web App",
    icon: "📖",
    stars: "★★★★★",
    cardTone: "yellow",
    tint: "#FFD54F",
    description:
      "An AI-supported learning platform built with Lovable and Supabase, with ElevenLabs tools supporting its interactive learning experience.",
    tags: ["Lovable", "Supabase", "ElevenLabs"],
    url: "https://studyaura9999.lovable.app/",
    github: "https://github.com/Kishorebca-1",
    mark: "SA",
    accent: "lime",
    art: "study",
  },
  {
    n: "02",
    name: "AI Chat History Manager",
    type: "Data structures · C",
    badge: "Core C",
    icon: "💬",
    stars: "★★★★☆",
    cardTone: "blue",
    tint: "#42A5F5",
    description:
      "A smart chat management application that stores, organizes and retrieves conversations efficiently using linked lists and data structures.",
    tags: ["C Programming", "Data Structures", "Linked List"],
    url: "https://github.com/Kishorebca-1/Ai_Chat_History_Manager",
    github: "https://github.com/Kishorebca-1/Ai_Chat_History_Manager",
    mark: "CH",
    accent: "blue",
    art: "chat",
  },
  {
    n: "03",
    name: "MedBand X1",
    previewKey: "medband",
    type: "Healthcare · IoT",
    badge: "IoT / AI",
    icon: "⌚",
    stars: "★★★★★",
    cardTone: "red",
    tint: "#EF5350",
    description:
      "A wearable emergency healthcare monitoring system capable of tracking vital signs and providing AI-powered health alerts.",
    tags: ["RF Monitor", "SpO₂", "AI Alerts", "Dashboard"],
    url: "https://medband-dashboard.vercel.app/",
    github: "https://github.com/Kishorebca-1/medband-dashboard",
    mark: "M1",
    accent: "amber",
    art: "med",
  },
  {
    n: "04",
    name: "Personal Portfolio",
    previewKey: "personal-portfolio",
    type: "Web development",
    badge: "Web Dev",
    icon: "💻",
    stars: "★★★★★",
    cardTone: "orange",
    tint: "#FB8C00",
    description:
      "A responsive portfolio website built with HTML, CSS, and JavaScript, with EmailJS powering its contact form.",
    tags: ["HTML5", "CSS3", "JavaScript", "EmailJS"],
    url: "https://kb2007portfolio.netlify.app/",
    github: "https://github.com/Kishorebca-1/Personal_Portfolio",
    mark: "KB",
    accent: "pink",
    art: "web",
  },
  {
    n: "05",
    name: "MedZyra",
    previewKey: "medzyra",
    type: "Patient & doctor platform",
    badge: "Healthcare App",
    icon: "🩺",
    stars: "★★★★★",
    cardTone: "cyan",
    tint: "#26C6DA",
    description:
      "A patient and doctor web app with secure medical document uploads, OCR analysis, AI-assisted health interviews, and consultation workflows.",
    tags: ["React 19", "Express", "Supabase", "AI / OCR"],
    url: "https://medzyra-frontend.onrender.com",
    github: "https://github.com/Kishorebca-1/MedZyra-Frontend",
    mark: "MZ",
    accent: "blue",
    art: "med",
  },
  {
    n: "06",
    name: "React Portfolio",
    previewKey: "react-portfolio",
    type: "Personal portfolio website",
    badge: "React · Vite",
    icon: "💻",
    stars: "★★★★★",
    cardTone: "orange",
    tint: "#FB8C00",
    description:
      "A single-page React portfolio bringing together an animated introduction, project previews, skills, certificates, and contact details.",
    tags: ["React", "Vite", "TypeScript", "Motion"],
    url: "https://react-portfolio-three-pied.vercel.app/",
    github: "https://github.com/Kishorebca-1/React-Portfolio",
    mark: "RP",
    accent: "pink",
    art: "web",
  },
  {
    n: "07",
    name: "INGuide Wellness Platform",
    previewKey: "inguide",
    type: "Personalized wellness platform",
    badge: "Wellness App",
    icon: "🌿",
    stars: "★★★★★",
    cardTone: "cyan",
    tint: "#58d6a3",
    description:
      "A full-stack wellness app with personalized dashboards, mood check-ins, private journaling, daily priorities, guided activities, habit reminders, wellness resources, and progress tracking.",
    tags: ["React 19", "Node.js", "Express", "PostgreSQL", "Supabase", "JWT", "Google OAuth"],
    url: "https://wellness-client-pcah.onrender.com/",
    github: "https://github.com/Krish629/Wellness-old",
    previews: [ // Add screenshot paths as you upload them.
      // { src: "/images/projects/inguide/dashboard.webp", alt: "INGuide dashboard", caption: "Personalized dashboard" },
    ],
    mark: "IG",
    accent: "lime",
    art: "med",
  },
];
const skills = [
  {
    group: "Frontend",
    num: "01",
    items: ["HTML5", "CSS3", "JavaScript", "React"],
  },
  {
    group: "Programming & Algorithms",
    num: "02",
    items: [
      "C Programming",
      "Python",
      "Java",
      "Data Structures & Algorithms",
      "AI-Assisted Coding",
    ],
  },
  {
    group: "Backend & APIs",
    num: "03",
    items: ["Node.js", "FastAPI", "REST API Development", "Docker"],
  },
  {
    group: "Databases & Analytics",
    num: "04",
    items: ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Data Analysis"],
  },
  {
    group: "Cloud & AI",
    num: "05",
    items: [
      "AWS Fundamentals",
      "Google Cloud",
      "Generative AI",
      "Large Language Models",
      "AI Principles",
      "Gemini Enterprise",
      "Multi-Agent Workflows",
    ],
  },
  {
    group: "Professional Skills",
    num: "06",
    items: ["Communication", "Technical Research", "Problem Solving", "Debugging"],
  },
];
const skillShowcaseGroups = [
  {
    title: "Code & workflow",
    items: [
      { name: "VS Code", logo: "vscode" },
      { name: "Git", logo: "git" },
      { name: "GitHub", logo: "github" },
      { name: "Vite", logo: "vite" },
    ],
  },
  {
    title: "Deployment platforms",
    items: [
      { name: "Render", logo: "render" },
      { name: "Vercel", logo: "vercel" },
      { name: "Netlify", logo: "netlify" },
      { name: "Railway", logo: "railway" },
    ],
  },
  {
    title: "Cloud & development",
    items: [
      { name: "Docker", logo: "docker" },
      { name: "AWS", logo: "aws" },
      { name: "Google Cloud", logo: "googlecloud" },
      { name: "Gemini", logo: "gemini" },
    ],
  },
  {
    title: "API & backend tools",
    items: [
      { name: "Postman", logo: "postman" },
      { name: "Supabase", logo: "supabase" },
    ],
  },
  {
    title: "AI & productivity tools",
    items: [
      { name: "Google Workspace", logo: "googleworkspace" },
      { name: "ChatGPT", logo: "chatgpt" },
      { name: "GitHub Copilot", logo: "githubcopilot" },
      { name: "Perplexity", logo: "perplexity" },
    ],
  },
  {
    title: "Project services",
    items: [
      { name: "Cloudinary", logo: "cloudinary" },
      { name: "EmailJS", icon: Mail },
    ],
  },
];
const education = [
  {
    years: "2025 — PRESENT",
    title: "Bachelor in Computer Application",
    school: "Inspiria Knowledge Campus",
    note: "Studying data structures, DBMS, Java, web technologies and software engineering.",
    current: true,
  },
  {
    years: "2024 — 2025",
    title: "Higher Secondary · 10+2",
    school: "Cooch Behar Ram Bhola High School",
    note: "Arts stream with Computer Application, Political Science and Geography.",
  },
  {
    years: "2023",
    title: "Secondary Education · 10th",
    school: "Cooch Behar Ram Bhola High School",
    note: "Built a strong academic foundation across Mathematics, Science and English.",
  },
];
const achievements = [
  {
    title: "C Programming Basics",
    issuer: "Simplilearn SkillUp",
    label: "Certificate",
    kind: "certificate",
    tone: "green",
    description:
      "Completed a course covering programming concepts, operators, loops, arrays and functions.",
    tags: ["C", "Programming", "Problem solving"],
    href: "https://lnkd.in/p/d-gMM5ur",
  },
  {
    title: "DDTA Diploma",
    issuer: "Computer Training Centre",
    label: "Diploma",
    kind: "diploma",
    tone: "amber",
    description:
      "Completed a Diploma in Digital Techniques & Applications with practical computer knowledge.",
    tags: ["DDTA", "Office", "Computer"],
    href: "https://lnkd.in/p/dPGRsjhD",
  },
  {
    title: "HTML & CSS",
    issuer: "Frontend Development",
    label: "Course",
    kind: "course",
    tone: "blue",
    description:
      "Learned HTML5, CSS3, Flexbox, Grid, responsive design and modern interface development.",
    tags: ["HTML", "CSS", "Responsive design"],
  },
  {
    title: "MedBand X1",
    issuer: "Healthcare Innovation",
    label: "Innovation",
    kind: "innovation",
    tone: "green",
    description:
      "Created a smart wearable healthcare concept integrating biosensors and emergency response.",
    tags: ["IoT", "Healthcare", "AI"],
    href: "https://github.com/Kishorebca-1/Medband_X1",
  },
  {
    title: "Academic Excellence",
    issuer: "Inspiria Knowledge Campus",
    label: "Award",
    kind: "award",
    tone: "amber",
    description:
      "Recognized for strong academic performance and continued learning.",
    tags: ["BCA", "Academic", "Excellence"],
  },
  {
    title: "Hackathon",
    issuer: "Team Participation",
    label: "Event",
    kind: "event",
    tone: "blue",
    description:
      "Participated in collaborative coding competitions focused on developing innovative solutions.",
    tags: ["Hackathon", "Teamwork", "Innovation"],
  },
];
const achievementStats = [
  { value: "36", label: "Certificates", icon: Award },
  { value: "7", label: "Projects", icon: Code2 },
  { value: "25+", label: "Technologies", icon: Sparkles },
  { value: "2+", label: "Years Learning", icon: GraduationCap },
];

function Header() {
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(() => window.location.hash || "#top");
  useEffect(() => {
    const updateActiveHash = () => setActiveHash(window.location.hash || "#top");
    window.addEventListener("hashchange", updateActiveHash);
    return () => window.removeEventListener("hashchange", updateActiveHash);
  }, []);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  const links = [
    ["#top", "Home"],
    ["#about", "About"],
    ["#skills", "Skills"],
    ["#projects", "Projects"],
    ["#certificates", "Certificates"],
    ["#contact", "Contact"],
  ];
  return (
    <header className="site-header">
      <a
        href="#top"
        className="brand"
        onClick={() => setOpen(false)}
        aria-label="Kishore Barman home"
      >
        <Code2 className="brand-code" size={29} strokeWidth={3} />
        <span>
          <b>Kishore</b>
          <span className="brand-muted">.dev</span>
        </span>
      </a>
      <button
        className="mobile-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-navigation"
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="site-navigation"
        aria-label="Main navigation"
        className={open ? "main-nav nav-open" : "main-nav"}
      >
        {links.map(([to, label]) => {
          const active = activeHash === to;
          return (
            <a
              key={to}
              href={to}
              onClick={() => {
                setOpen(false);
                scrollToSection(to, { showContactIntro: to === "#contact" });
              }}
              className={`nav-link ${active ? "active" : ""}`}
            >
              {label}
            </a>
          );
        })}
        <span className="nav-mobile-cta">
          <a href="#contact" onClick={() => { setOpen(false); scrollToSection("#contact", { showContactIntro: true }); }}>
            Hire Me <ArrowUpRight size={15} />
          </a>
        </span>
      </nav>
      <a className="header-cta" href="#contact" onClick={() => scrollToSection("#contact", { showContactIntro: true })}>
        Hire Me <ArrowUpRight size={16} />
      </a>
      <span
        className="route-progress"
        key={activeHash}
      />
    </header>
  );
}
function Footer() {
  const links = [
    ["#top", "Home"],
    ["#about", "About"],
    ["#skills", "Skills"],
    ["#projects", "Projects"],
    ["#certificates", "Certificates"],
    ["#contact", "Contact"],
  ];
  const scrollToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="footer">
      <div className="footer-main">
        <a href="#top" className="brand footer-brand" aria-label="Kishore Barman home">
          <span className="brand-mark" aria-hidden="true">
            <Code2 size={18} />
          </span>
          <span>
            <b>Kishore</b><span className="brand-muted">.dev</span>
          </span>
        </a>
        <nav className="footer-nav" aria-label="Footer navigation">
          {links.map(([to, label]) => (
            <a key={to} href={to} onClick={() => scrollToSection(to, { showContactIntro: to === "#contact" })}>{label}</a>
          ))}
        </nav>
        <div className="footer-actions">
          <a
            className="footer-resume-link"
            href="/Kishore-Barman-Resume.pdf"
            download
          >
            <Download size={15} /> Resume
          </a>
          <div className="footer-socials" role="group" aria-label="Contact and social links">
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github size={17} />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={17} />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email">
              <Mail size={17} />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span className="mono">© {new Date().getFullYear()} KISHORE BARMAN</span>
        <span className="footer-location"><MapPin size={14} /> {profile.location}</span>
        <button type="button" className="footer-top-button" onClick={scrollToTop}>
          Back to top <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
}
function Shell({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
function Eyebrow({ children, index }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-index mono">{index}</span>
      <span>{children}</span>
    </div>
  );
}
function PageHeading({ eyebrow, index, title, accent, description }) {
  return (
    <div className="page-heading">
      <Eyebrow index={index}>{eyebrow}</Eyebrow>
      <h1>
        {title} <span className="text-accent">{accent}</span>
      </h1>
      {description && <p>{description}</p>}
    </div>
  );
}
function ProjectCard({ project, compact = false }) {
  const liveHref = project.url || project.github || profile.github;
  const repoHref = project.github || project.url || profile.github;

  return (
    <article
      className={`pp-project-card pp-${project.cardTone} ${compact ? "pp-project-compact" : ""}`}
    >
      <div className="pp-project-top">
        <div className="pp-project-icon" aria-hidden="true">
          {project.icon}
        </div>
        <div className="pp-project-badge">
          <span>{project.badge}</span>
          <div className="pp-stars" aria-label={`Rating ${project.stars}`}>
            {project.stars}
          </div>
        </div>
      </div>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <div className="pp-tech-stack">
        {project.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="pp-project-footer">
        <a
          href={liveHref}
          target="_blank"
          rel="noreferrer"
          className="pp-learn-more"
        >
          Click to learn more →
        </a>
        <div className="pp-project-links">
          <a
            href={repoHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.name} GitHub repository`}
          >
            <Github size={16} />
          </a>
          <a
            href={liveHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${project.name}`}
          >
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}

function ProjectLinksSheet({ project, fullscreen = false }) {
  const liveHref = project.url || project.github || profile.github;
  const repoHref = project.github || project.url || profile.github;

  return (
    <div
      className={`pp-links-sheet ${fullscreen ? "pp-links-sheet-fullscreen" : ""}`}
    >
      <div className="pp-links-sheet-head">
        <span className="pp-links-kicker">PROJECT {project.n}</span>
        <strong>{project.name}</strong>
        <p>{project.type}</p>
      </div>
      <div className="pp-links-actions">
        <a
          href={repoHref}
          target="_blank"
          rel="noreferrer"
          className="pp-link-pill"
        >
          <Github size={fullscreen ? 18 : 14} />
          <span>Source Code</span>
          <ArrowUpRight size={fullscreen ? 17 : 13} />
        </a>
        <a
          href={liveHref}
          target="_blank"
          rel="noreferrer"
          className="pp-link-pill pp-link-pill-primary"
        >
          <span>{project.url ? "Live Preview" : "View Repo"}</span>
          <ArrowUpRight size={fullscreen ? 17 : 13} />
        </a>
      </div>
    </div>
  );
}
function showcaseCard(project) {
  const colors = {
    lime: "#c8fa5f",
    blue: "#82caff",
    amber: "#ffd089",
    pink: "#e6a8dc",
  };
  const accent = colors[project.accent] || colors.lime;
  const escapeSvgText = (value) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const title = escapeSvgText(project.name);
  const type = escapeSvgText(project.type);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 680"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#151e2d"/><stop offset="1" stop-color="#080b12"/></linearGradient><radialGradient id="r"><stop stop-color="${accent}" stop-opacity=".34"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="680" fill="url(#g)"/><circle cx="900" cy="250" r="390" fill="url(#r)"/><g opacity=".1" stroke="#fff"><path d="M0 100H1200M0 200H1200M0 300H1200M0 400H1200M0 500H1200M100 0V680M200 0V680M300 0V680M400 0V680M500 0V680M600 0V680M700 0V680M800 0V680M900 0V680M1000 0V680M1100 0V680"/></g><text x="78" y="110" fill="${accent}" font-family="Arial,sans-serif" font-size="22" letter-spacing="5">KISHORE BARMAN · SELECTED WORK</text><text x="78" y="345" fill="#f0f2eb" font-family="Arial,sans-serif" font-size="76" font-weight="700">${title}</text><text x="82" y="405" fill="#a2a8a9" font-family="Arial,sans-serif" font-size="25">${type}</text><rect x="82" y="490" width="90" height="5" rx="2" fill="${accent}"/><text x="1080" y="570" text-anchor="end" fill="#c8fa5f" font-family="Arial,sans-serif" font-size="42" font-weight="700">${project.n}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function About() {
  return (
    <div id="about" className="page-width inner-page">
      <PageHeading
        index="01"
        eyebrow="THE PERSON BEHIND THE CODE"
        title="Hello, I’m"
        accent="Kishore."
        description="A BCA student and Full Stack Developer Intern building useful, AI-powered web experiences in West Bengal."
      />
      <section className="about-intro">
        <div className="about-image">
          <img src="/images/profile.jpg" alt="Kishore Barman" />
          <span className="mono">A RECENT PORTRAIT · KB</span>
        </div>
        <div className="about-bio">
          <Eyebrow index="01A">MY STORY, SO FAR</Eyebrow>
          <h2>
            Good work starts with a good{" "}
            <span className="text-accent">question.</span>
          </h2>
          <p>
            I’m Kishore Barman, a BCA student at Inspiria Knowledge Campus and
            a Full Stack Developer Intern at Inspiria Education Services Pvt.
            Ltd., working on-site in Siliguri. I’m building a personalized
            wellness application with HTML, CSS, JavaScript, React, Node.js,
            Express, and PostgreSQL. I use AI throughout my workflow to plan,
            build, and refine useful, user-focused features.
          </p>
          <p>
            I also serve as Project Owner, helping clarify requirements, plan
            priorities, coordinate development across the team, and track
            progress. Working on features like wellness check-ins, journaling,
            habit tracking, and personalized follow-ups has taught me to connect
            technical decisions with people’s needs. My certificates across
            programming, web development, APIs, databases, cloud, generative AI,
            and communication support my ongoing learning. I continue to grow
            through my BCA studies, hands-on projects, and membership in
            Inspiria Computing Club.
          </p>
          <div className="about-facts">
            <span>
              <MapPin size={15} />
              {profile.location}
            </span>
            <span>
              <GraduationCap size={16} />
              BCA · 2025 — present
            </span>
            <span>
              <BriefcaseBusiness size={15} />
              Full Stack Developer Intern · Sep 2026 — present
            </span>
          </div>
          <div className="hero-social">
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Github size={16} /> GitHub <ArrowUpRight size={13} />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={16} /> LinkedIn <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </section>
      <section className="education-section">
        <div className="section-top">
          <div>
            <Eyebrow index="02">WHERE I’VE BEEN LEARNING</Eyebrow>
            <h2>
              Education <span className="text-accent">timeline.</span>
            </h2>
          </div>
        </div>
        <div className="timeline">
          {education.map((item, i) => (
            <article className="timeline-item" key={item.years}>
              <div className="timeline-marker">0{i + 1}</div>
              <div className="timeline-card">
                <div className="timeline-meta mono">
                  {item.years}
                  {item.current && (
                    <span className="current-chip">
                      <i /> CURRENT
                    </span>
                  )}
                </div>
                <h3>{item.title}</h3>
                <h4>{item.school}</h4>
                <p>{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="hobbies-section" id="hobbies">
        <div className="section-top">
          <div>
            <Eyebrow index="03">LIFE OUTSIDE THE CODE</Eyebrow>
            <h2>
              My <span className="text-accent">hobbies.</span>
            </h2>
          </div>
        </div>
        <PendulumWipeHero
          className="hobbies-pendulum"
          height="min(68svh, 620px)"
          brand="KISHORE · OFF THE CLOCK"
          links={[]}
          questions={[
            "A QUIET MOMENT?",
            "A LITTLE MOVEMENT?",
            "MY NEXT IDEA?",
            "A NEW PLACE?",
          ]}
          answers={[
            "READING.",
            "FITNESS.",
            "COFFEE & CODING.",
            "PROBLEM SOLVING.",
            "GAMING.",
            "TRAVELLING.",
          ]}
          tagline="Reading · fitness · coffee · coding · problem solving · gaming · travelling"
          ctaLabel="Say hello"
          ctaHref="#contact"
          autoplay
        />
      </section>
    </div>
  );
}

function ProjectPreviewGallery({ project }) {
  const source = project.previews?.length
    ? project.previews
    : [{
        src: showcaseCard(project),
        alt: `Project artwork for ${project.name}`,
        caption: "Project cover",
      }];
  const previews = source.map((item) =>
    typeof item === "string" ? { src: item, alt: `${project.name} preview` } : item,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const active = previews[activeIndex];
  const move = (direction) =>
    setActiveIndex((current) => (current + direction + previews.length) % previews.length);

  return (
    <section className="pp-preview-gallery" aria-label={`${project.name} screenshots`}>
      <img src={active.src} alt={active.alt || `${project.name} preview`} />
      <div className="pp-preview-gallery-controls">
        {previews.length > 1 ? (
          <button type="button" onClick={() => move(-1)} aria-label="Previous preview">
            ←
          </button>
        ) : <span />}
        <div className="pp-preview-gallery-caption" aria-live="polite">
          <span>{active.caption || active.alt || project.name}</span>
          <small>{activeIndex + 1} / {previews.length}</small>
        </div>
        {previews.length > 1 ? (
          <button type="button" onClick={() => move(1)} aria-label="Next preview">
            →
          </button>
        ) : <span />}
      </div>
    </section>
  );
}
function Work() {
  const [cloudPreviews, setCloudPreviews] = useState({});

  useEffect(() => {
    let active = true;
    fetch("/api/previews")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active && data?.previews) setCloudPreviews(data.previews);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div id="projects" className="page-width inner-page">
      <PageHeading
        index="02"
        eyebrow="A COLLECTION OF BUILDS & EXPERIMENTS"
        title="Work in"
        accent="progress."
        description="A growing collection of learning projects, small experiments and ideas brought to life."
      />
      <section className="project-deck-section">
        <div className="deck-heading">
          <Eyebrow index="01A">A CLOSER LOOK</Eyebrow>
          <h2>
            Ideas in <span className="text-accent">motion.</span>
          </h2>
          <p>
            Drag, click, or use the arrow keys to move through selected
            projects.
          </p>
        </div>
        <TumbleDeckShowcase
          cards={projects.map((project) => {
            const preview = project.previewKey
              ? cloudPreviews[project.previewKey]?.[0]
              : null;
            return {
              src: preview?.src || showcaseCard(project),
              alt: preview?.alt || `Project artwork for ${project.name}`,
            };
          })}
          height="min(72svh, 700px)"
          aspect={1.78}
          scrollPerCard={420}
          depth={4}
          background="#0e1422"
          ariaLabel="Selected project showcase"
        />
      </section>
      <div className="work-filter-row">
        <span className="mono">07 PROJECTS · CLICK ANY FOLDER TO INSPECT</span>
        <span className="work-filter">
          <i /> PROJECT ARCHIVE
        </span>
      </div>
      <div className="project-folder-list">
        {projects.map((project) => {
          const p = project.previewKey
            ? {
                ...project,
                previews:
                  cloudPreviews[project.previewKey] ?? project.previews,
              }
            : project;
          return (
          <div className="project-folder-item" key={p.n}>
            <FrostedFolderLookbook
              title={p.name}
              subtitle={`${p.badge} · ${p.stars}`}
              line={`PROJECT ${p.n} / 07`}
              footer="Click to open"
              wordmark={p.mark}
              tint={p.tint}
              background="#0b111d"
              height="min(68svh, 540px)"
              openLabel={`Open ${p.name}`}
              closeLabel={`Close ${p.name}`}
              sheets={[
                {
                  code: `Card ${p.n}`,
                  title: p.name,
                  detail: p.badge,
                  render: () => <ProjectCard project={p} compact />,
                  renderFullscreen: () => <ProjectCard project={p} />,
                },
                {
                  code: "Links",
                  title: "Project Links",
                  detail: "GitHub & Live",
                  render: () => <ProjectLinksSheet project={p} />,
                  renderFullscreen: () => (
                    <ProjectLinksSheet project={p} fullscreen />
                  ),
                },
                {
                  code: "Photo",
                  title: "Preview",
                  detail: p.type,
                  image: p.previews?.[0]?.src || p.previews?.[0] || showcaseCard(p),
                  alt: `Project preview for ${p.name}`,
                  renderFullscreen: () => <ProjectPreviewGallery project={p} />,
                },
              ]}
            />
          </div>
          );
        })}
      </div>
      <div className="github-callout">
        <div className="github-stamp">
          <Github size={23} />
        </div>
        <div>
          <span className="mono">THE REPOSITORIES KEEP GROWING</span>
          <h3>More experiments live on GitHub.</h3>
        </div>
        <Button variant="secondary" asChild>
          <a href={profile.github} target="_blank" rel="noreferrer">
            Visit GitHub <ArrowUpRight size={16} />
          </a>
        </Button>
      </div>
    </div>
  );
}

function Achievements() {
  const defaultSlides = achievements.map((item, idx) => ({
    title: item.title,
    caption: item.description,
    palette: ["alpine", "dawn", "dusk", "mist"][idx % 4],
    seed: (idx + 1) * 11,
    date: `${item.label} · ${item.issuer}`,
    href: item.href || profile.linkedin,
    tags: item.tags,
  }));

  const [slides, setSlides] = useState(defaultSlides);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    const feedUrl =
      import.meta.env.VITE_LINKEDIN_FEED_URL || "/linkedin-posts.json";
    let active = true;
    fetch(feedUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        setSlides(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedPost) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedPost(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedPost]);

  return (
    <div id="certificates" className="page-width inner-page achievements-page">
      <PageHeading
        index="04"
        eyebrow="MILESTONES & LINKEDIN POSTS"
        title="Achievements &"
        accent="LinkedIn feed."
        description="Click any polaroid print to pop open the full LinkedIn post. Posts load automatically from your LinkedIn feed."
      />
      <section className="achievement-stats" aria-label="Achievement summary">
        {achievementStats.map((item, index) => {
          const Icon = item.icon;
          return (
            <article className="achievement-stat" key={item.label}>
              <span className="achievement-stat-icon">
                <Icon size={19} />
              </span>
              <span className="mono">0{index + 1} / SUMMARY</span>
              <CountUp value={item.value} />
              <p>{item.label}</p>
            </article>
          );
        })}
      </section>
      <CertificatesSection />
      {selectedPost &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="ffl-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selectedPost.title || "LinkedIn Post"}
            onClick={() => setSelectedPost(null)}
          >
            <button
              type="button"
              className="ffl-modal-close"
              aria-label="Close LinkedIn post"
              onClick={() => setSelectedPost(null)}
            >
              ×
            </button>
            <div
              className="ffl-modal-panel linkedin-post-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {selectedPost.image ? (
                <img
                  src={selectedPost.image}
                  alt={selectedPost.alt || selectedPost.title || ""}
                  className="linkedin-post-image"
                />
              ) : null}
              <div className="linkedin-post-body">
                <span className="pp-links-kicker">
                  {selectedPost.date || "LINKEDIN POST"}
                </span>
                <h3>{selectedPost.title}</h3>
                <p>{selectedPost.caption}</p>
                {Array.isArray(selectedPost.tags) &&
                selectedPost.tags.length > 0 ? (
                  <div className="pp-tech-stack">
                    {selectedPost.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                ) : null}
                <div className="linkedin-post-actions">
                  <a
                    href={selectedPost.href || profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="pp-link-pill pp-link-pill-primary"
                  >
                    <Linkedin size={16} />
                    <span>View on LinkedIn</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function Skills() {
  const art = ["verdant", "glacier", "dusk", "aurora", "verdant", "glacier"];
  return (
    <div id="skills" className="page-width inner-page">
      <PageHeading
        index="03"
        eyebrow="SKILLS & AREAS OF FOCUS"
        title="My current"
        accent="toolkit."
        description="A current snapshot of skills from certificates, coursework, and hands-on projects."
      />
      <section className="skills-layout">
        <div className="skills-folder-grid">
          {skills.map((group, i) => (
            <GlassFolder
              key={group.group}
              label={group.group}
              meta={`${group.items.length} skills`}
              tone="dark"
              art={art[i]}
              seed={i + 3}
              action="none"
              width={250}
              files={group.items.map((name, j) => ({
                name,
                meta: `${group.num}.${String(j + 1).padStart(2, "0")} · ${group.group}`,
              }))}
            />
          ))}
        </div>
        <aside className="learning-card">
          <div className="learning-symbol">
            <Code2 size={26} />
          </div>
          <span className="mono">THE NEXT COMMIT</span>
          <h2>
            Learning is part of the <span className="text-accent">work.</span>
          </h2>
          <p>
            I’m building on my certificates with hands-on work in APIs,
            databases, cloud tools and AI, while strengthening clean code and
            problem solving.
          </p>
          <div className="learning-status">
            <span className="status-dot" /> ALWAYS IN PROGRESS
          </div>
        </aside>
      </section>
      <section className="stack-showcase" aria-labelledby="stack-showcase-title">
        <div className="stack-showcase-heading">
          <div>
            <Eyebrow index="01">TOOLS & PLATFORMS</Eyebrow>
            <h2 id="stack-showcase-title">
              Tools I work <span className="text-accent">with.</span>
            </h2>
            <p>Developer tools, deployment platforms, and services used across my projects and learning.</p>
          </div>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            View LinkedIn <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="stack-groups">
          {skillShowcaseGroups.map((group) => (
            <section className="stack-group" key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              <div className="stack-logo-grid">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div className="stack-logo-card" key={item.name}>
                      <span className="stack-logo-image" aria-hidden="true">
                        {item.logo ? (
                          <img src={`/images/tech-stack/${item.logo}.svg`} alt="" loading="lazy" />
                        ) : (
                          <Icon size={28} strokeWidth={1.8} />
                        )}
                      </span>
                      <span>{item.name}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
      <ContactBanner />
    </div>
  );
}

function ContactBanner() {
  return (
    <section className="contact-banner page-width">
      <div className="contact-banner-art">
        <span>↗</span>
        <i />
        <i />
        <i />
      </div>
      <div className="contact-banner-copy">
        <Eyebrow index="04">HAVE AN IDEA IN MIND?</Eyebrow>
        <h2>
          Let’s make
          <br />
          <span className="text-accent">something good.</span>
        </h2>
        <p>
          Open to internship opportunities, collaborations, and conversations
          about building for the web.
        </p>
        <Button asChild>
          <a href="#contact" onClick={() => scrollToSection("#contact", { showContactIntro: true })}>
            Start a conversation <ArrowUpRight size={16} />
          </a>
        </Button>
      </div>
      <div className="contact-banner-foot mono">
        <span>GOOD THINGS START SOMEWHERE.</span>
        <ArrowUpRight size={18} />
      </div>
    </section>
  );
}

function Contact() {
  const [introDone, setIntroDone] = useState(true);
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  useEffect(() => {
    const showIntro = () => setIntroDone(false);
    const showIntroForContactHash = () => {
      if (window.location.hash === "#contact") showIntro();
    };
    window.addEventListener("portfolio:open-contact-intro", showIntro);
    window.addEventListener("hashchange", showIntroForContactHash);
    showIntroForContactHash();
    const section = document.getElementById("contact");
    if (!section || !("IntersectionObserver" in window)) {
      return () => {
        window.removeEventListener("portfolio:open-contact-intro", showIntro);
        window.removeEventListener("hashchange", showIntroForContactHash);
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIntroDone(false);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      window.removeEventListener("portfolio:open-contact-intro", showIntro);
      window.removeEventListener("hashchange", showIntroForContactHash);
    };
  }, []);
  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errorMsg) setErrorMsg("");
    if (status) setStatus(null);
  };
  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (!name) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!subject) {
      setErrorMsg("Please enter a subject.");
      return;
    }
    if (message.length < 20) {
      setErrorMsg("Message should be at least 20 characters.");
      return;
    }

    setSending(true);
    setErrorMsg("");
    setStatus(null);

    try {
      const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: "service_wkka0hd",
            template_id: "template_atk5sep",
            user_id: "HZSa1DLJrshermGDI",
            template_params: { name, email, subject, message },
          }),
        },
      );
      if (!response.ok) {
        throw new Error(`EmailJS responded with ${response.status}`);
      }
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("EmailJS Error:", err);
      setStatus("error");
      setErrorMsg("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };
  return (
    <div id="contact" className="page-width inner-page contact-page">
      {!introDone &&
        createPortal(
        <div className="connect-intro-overlay">
          <Suspense fallback={<div className="glass-cube-loading" aria-label="Loading cube" />}>
            <GlassCube
              palette="fire"
              theme="auto"
              cameraDistance={14.2}
              interactive={false}
              wheelZoom={false}
              className="h-full w-full"
            />
          </Suspense>
          <div className="connect-intro-copy connect-intro-copy-left">
            <span className="connect-intro-kicker mono">01 / BRING AN IDEA</span>
            <p>
              Let’s solve<br />
              a <strong>problem.</strong>
            </p>
          </div>
          <div className="connect-intro-copy connect-intro-copy-right">
            <span className="connect-intro-kicker mono">02 / START A CONVERSATION</span>
            <p>
              Let’s get<br />
              <strong>connected.</strong>
            </p>
          </div>
          <svg
            className="connect-intro-arrow"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="connect-intro-arrowhead"
                markerWidth="5"
                markerHeight="5"
                refX="4"
                refY="2.5"
                orient="auto"
              >
                <path d="M0 0 L5 2.5 L0 5 Z" />
              </marker>
            </defs>
            <path
              d="M81 54 C82 67 91 72 92 90"
              markerEnd="url(#connect-intro-arrowhead)"
            />
          </svg>
          <button
            type="button"
            onClick={() => setIntroDone(true)}
            className="connect-intro-continue"
          >
            Continue to Connect →
          </button>
        </div>,
        document.body,
      )}
      <PageHeading
        index="05"
        eyebrow="SAY HELLO, ASK A QUESTION, START A CONVERSATION"
        title="Let’s talk"
        accent="about it."
        description="Have an internship, a project idea, or a question? My inbox is open."
      />
      <section className="contact-layout">
        <div className="contact-form-wrap">
          <div className="form-heading">
            <span className="form-icon">
              <Mail size={19} />
            </span>
            <div>
              <h2>Send a message</h2>
              <p>It goes straight to my inbox via EmailJS.</p>
            </div>
          </div>
          {status === "sent" && (
            <p className="form-success">
              <Check size={16} /> Message sent successfully!
            </p>
          )}
          {errorMsg && (
            <p className="form-error" role="alert">
              {errorMsg}
            </p>
          )}
          <form className="contact-form" onSubmit={submit}>
            <label>
              Your name
              <input
                name="name"
                value={form.name}
                onChange={update}
                placeholder="e.g. Alex Morgan"
                required
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                placeholder="alex@company.com"
                required
              />
            </label>
            <label>
              What’s this about?
              <input
                name="subject"
                value={form.subject}
                onChange={update}
                placeholder="Internship, collaboration…"
                required
              />
            </label>
            <label>
              Your message
              <textarea
                name="message"
                rows="5"
                value={form.message}
                onChange={update}
                placeholder="Tell me a little about it…"
                required
              />
            </label>
            <Button type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send Message"} <Send size={15} />
            </Button>
            <span className="form-note mono">
              DIRECT MESSAGE POWERED BY EMAILJS.
            </span>
          </form>
        </div>
        <aside className="contact-aside">
          <div className="contact-info-card">
            <span className="mono">FIND ME HERE</span>
            <h3>
              Open to new
              <br />
              <span className="text-accent">conversations.</span>
            </h3>
            <p>
              Currently open to internships, collaborations, and good questions
              about tech.
            </p>
            <a className="contact-email" href={`mailto:${profile.email}`}>
              <AtSign size={16} />
              {profile.email}
              <ArrowUpRight size={14} />
            </a>
            <div className="contact-socials">
              <a href={profile.github} target="_blank" rel="noreferrer">
                <Github />
                GitHub
                <ArrowUpRight size={14} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                <Linkedin />
                LinkedIn
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <div className="contact-location">
            <MapPin size={16} />
            <div>
              <span className="mono">BASED IN</span>
              <b>{profile.location}</b>
            </div>
            <span className="location-globe">◎</span>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <Shell>
      <main className="single-page-portfolio">
        <Suspense fallback={<div className="route-loading" role="status">Loading portfolio…</div>}>
          <HomePage profile={profile} />
        </Suspense>
        <About />
        <Skills />
        <Work />
        <Achievements />
        <Contact />
      </main>
    </Shell>
  );
}
