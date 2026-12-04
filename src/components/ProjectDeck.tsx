"use client";

import { useRef, type ReactNode } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";

export type Project = {
  name: string;
  /** One sentence for screen readers: what the item is. */
  summary: string;
  url: string;
  /** Short address shown on the button when the real one is long. */
  display?: string;
  /** A screenshot or preview image, ideally 16:9. */
  image: string;
  /** The arrow's colour. */
  accent: string;
};

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProjectDeckProps = {
  projects: Project[];
  /** The page ground; the cut-out corner that holds the visit button is filled with it. */
  ground?: string;
  className?: string;
  children?: ReactNode;
};

export function ProjectDeck({
  projects,
  ground = "#E7E8EA",
  className,
  children,
}: ProjectDeckProps) {
  const deck = useRef(null as HTMLElement | null);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;
  const { scrollYProgress } = useScroll({
    target: deck,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 380,
    damping: 48,
    mass: 0.35,
  });

  if (count === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={deck}
        className={cn("relative w-full", className)}
        style={{ height: `${Math.max(1, count) * 85}svh` }}
        aria-label="Featured Deck"
      >
        <div
          className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden px-5 [perspective:1800px] sm:px-10 lg:px-14"
          style={{ position: "sticky", top: 0 }}
        >
          {projects.map((p, i) => (
            <Card
              key={`${p.url}-${i}`}
              p={p}
              i={i}
              count={count}
              progress={progress}
              still={reduce}
              ground={ground}
            />
          ))}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const ENTER = 0.72;

function arrived(j: number, v: number, count: number) {
  if (j <= 0) return 1;
  const span = Math.max(1, count - 1);
  return easeOut(clamp01((v * span - (j - 1)) / ENTER));
}

function Card({
  p,
  i,
  count,
  progress,
  still,
  ground,
}: {
  p: Project;
  i: number;
  count: number;
  progress: MotionValue<number>;
  still: boolean;
  ground: string;
}) {
  const above = (v: number) => {
    let n = 0;
    for (let j = i + 1; j < count; j++) n += arrived(j, v, count);
    return Math.min(3, n);
  };
  const y = useTransform(
    progress,
    (v) => `calc(${(1 - arrived(i, v, count)) * 108}svh - ${above(v) * 18}px)`,
  );
  const rotateX = useTransform(
    progress,
    (v) => -(1 - arrived(i, v, count)) * 30 + above(v) * 5,
  );
  const scale = useTransform(
    progress,
    (v) => 0.9 + 0.1 * arrived(i, v, count) - above(v) * 0.05,
  );
  const filter = useTransform(
    progress,
    (v) =>
      `blur(${((1 - arrived(i, v, count)) ** 2 * 12 + above(v) * 1.1).toFixed(2)}px)`,
  );
  const dim = useTransform(progress, (v) => above(v) * 0.15);
  const stillY = useTransform(progress, (v) =>
    arrived(i, v, count) >= 0.5 ? "0svh" : "110svh",
  );

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className="col-start-1 row-start-1 mt-[4svh] w-[min(100%,calc(84svh*16/9),1480px)] origin-[50%_25%] will-change-[transform,filter] max-sm:w-full"
      style={{
        zIndex: i + 1,
        ...(still ? { y: stillY } : { y, rotateX, scale, filter }),
      }}
    >
      <div
        className="relative overflow-hidden rounded-[24px] shadow-[0_50px_90px_-35px_rgba(10,12,20,0.5)]"
        style={{ background: ground }}
      >
        <img
          src={p.image}
          alt={p.name}
          loading={i < 2 ? "eager" : "lazy"}
          decoding="async"
          className="block aspect-[16/9] w-full object-cover object-top max-sm:aspect-[4/5]"
        />
        <Visit p={p} ground={ground} />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#0A0C14]"
          style={{ opacity: still ? 0 : dim }}
        />
      </div>
    </motion.article>
  );
}

function Visit({ p, ground }: { p: Project; ground: string }) {
  const R = 18;
  const corner = (
    <svg aria-hidden width={R} height={R} viewBox={`0 0 ${R} ${R}`} className="block">
      <path d={`M${R} 0 V${R} H0 A${R} ${R} 0 0 0 ${R} 0 Z`} fill={ground} />
    </svg>
  );
  return (
    <div className="absolute right-0 bottom-0 z-10">
      <div className="absolute right-0 bottom-full">{corner}</div>
      <div className="absolute right-full bottom-0">{corner}</div>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${p.name} (opens in a new tab)`}
        className="group flex items-center gap-4 rounded-tl-[20px] py-3 pr-1 pl-5 text-[#111318] outline-none sm:gap-5 sm:py-4 sm:pl-7"
        style={{ background: ground }}
      >
        <span className="flex flex-col leading-tight">
          <span className="text-[16px] font-semibold tracking-[-0.015em] sm:text-[19px]">
            {p.name}
          </span>
          <span className="text-[13px] text-[#3B3F48] underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-[15px]">
            {p.display ?? host(p.url)}
          </span>
        </span>
        <span
          className="grid size-11 place-items-center rounded-full text-white transition-transform duration-200 ease-out group-hover:rotate-45 group-active:scale-90 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 sm:size-[52px]"
          style={{ background: p.accent, outlineColor: p.accent }}
        >
          <ArrowUpRight className="size-5 sm:size-6" strokeWidth={2.2} />
        </span>
      </a>
    </div>
  );
}

export default ProjectDeck;
