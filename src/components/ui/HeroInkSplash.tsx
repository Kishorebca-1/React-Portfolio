"use client";

import { Fragment, useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  animate,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import "./hero-ink-splash.css";

const EASE = [0.22, 1, 0.36, 1] as const;
const SWEEP_EASE = [0.76, 0, 0.24, 1] as const;

const SPLASH = {
  fontTimeout: 0.8,
  drawAt: 0.15,
  drawDuration: 0.85,
  floodAt: 0.82,
  floodDuration: 0.72,
  openAt: 1.55,
  openDuration: 0.9,
};

const FLOOD = { fromRadius: 70, toRadius: 960 };

const DEFAULT_ROLES = [
  "BCA STUDENT",
  "FULL-STACK DEVELOPER",
  "AI BUILDER",
];

export interface HeroInkSplashProps {
  onOpen?: () => void;
  firstName?: string;
  lastName?: string;
  roles?: string[];
}

export function HeroInkSplash({
  onOpen,
  firstName = "KISHORE",
  lastName = "BARMAN",
  roles = DEFAULT_ROLES,
}: HeroInkSplashProps) {
  const prefersReduced = useReducedMotion();
  const [tracing, setTracing] = useState(false);
  const [done, setDone] = useState(false);

  const openedRef = useRef(false);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const mountedRef = useRef(true);
  const clipId = useId();
  const wipeId = useId();
  const filterId = useId();

  const hole = useMotionValue(0);
  const holeEdge = useTransform(hole, (value) => value - 1);
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      animRef.current?.stop();
      animRef.current = null;
    };
  }, []);

  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    onOpen?.();

    const radius =
      Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24;

    const controls = animate(hole, radius, {
      duration: SPLASH.openDuration,
      ease: SWEEP_EASE,
    });
    animRef.current = controls;
    controls.then(() => {
      if (mountedRef.current) setDone(true);
    });
  }, [hole, onOpen]);

  // Honor prefers-reduced-motion: skip splash and immediately signal open
  useEffect(() => {
    if (!prefersReduced) return;
    if (!openedRef.current) {
      openedRef.current = true;
      onOpen?.();
    }
    setDone(true);
  }, [prefersReduced, onOpen]);

  // Wait for fonts (with timeout) before tracing
  useEffect(() => {
    if (prefersReduced) return;
    let active = true;
    const timeout = new Promise((resolve) =>
      window.setTimeout(resolve, SPLASH.fontTimeout * 1000),
    );

    const fontReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    Promise.race([fontReady, timeout]).then(() => {
      if (active) setTracing(true);
    });

    return () => {
      active = false;
    };
  }, [prefersReduced]);

  // Schedule iris opening once tracing begins
  useEffect(() => {
    if (!tracing || prefersReduced) return;
    const timer = window.setTimeout(open, SPLASH.openAt * 1000);
    return () => window.clearTimeout(timer);
  }, [tracing, prefersReduced, open]);

  // Lock scroll while splash is active and allow any keydown to skip
  useEffect(() => {
    if (done || prefersReduced) return;

    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    const IGNORED_KEYS = new Set([
      "Shift",
      "Control",
      "Alt",
      "Meta",
      "Tab",
      "CapsLock",
    ]);

    const onKeyDown = (event: KeyboardEvent) => {
      if (IGNORED_KEYS.has(event.key)) return;
      open();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [done, prefersReduced, open]);

  if (done || prefersReduced || typeof document === "undefined") return null;

  return createPortal(
    <LazyMotion features={domAnimation}>
      <m.div
        aria-hidden="true"
        className="hero-ink-splash"
        style={{ maskImage, WebkitMaskImage: maskImage }}
        onPointerDown={open}
      >
        <div className="hero-ink-splash-top">
          <m.p
            className="hero-ink-splash-roles"
            initial={{ opacity: 0 }}
            animate={tracing ? { opacity: 1 } : undefined}
            transition={{ delay: 0.15, duration: 0.7 }}
          >
            {roles.map((role, index) => (
              <Fragment key={role}>
                {index > 0 && <span className="hero-ink-splash-slash">/</span>}
                <span>{role}</span>
              </Fragment>
            ))}
          </m.p>
        </div>

        <div className="hero-ink-splash-center">
          <svg
            viewBox="-240 23 1480 414"
            className="hero-ink-splash-svg"
          >
            <defs>
              <filter id={filterId}>
                <feMorphology
                  in="SourceAlpha"
                  operator="erode"
                  radius="2"
                  result="inside"
                />
                <feComposite in="SourceGraphic" in2="inside" operator="out" />
              </filter>

              <clipPath id={wipeId}>
                <m.rect
                  x={-260}
                  y={0}
                  width={1520}
                  height={440}
                  style={{ originX: 0 }}
                  initial={{ scaleX: 0 }}
                  animate={tracing ? { scaleX: 1 } : undefined}
                  transition={{
                    delay: SPLASH.drawAt,
                    duration: SPLASH.drawDuration,
                    ease: EASE,
                  }}
                />
              </clipPath>

              <clipPath id={clipId}>
                <m.circle
                  cx={0}
                  cy={230}
                  r={FLOOD.fromRadius}
                  initial={{ x: -320, scale: 1 }}
                  animate={
                    tracing
                      ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius }
                      : undefined
                  }
                  transition={{
                    delay: SPLASH.floodAt,
                    duration: SPLASH.floodDuration,
                    ease: SWEEP_EASE,
                  }}
                />
              </clipPath>
            </defs>

            {/* Stage 1: Traced silhouette outlines */}
            <g
              clipPath={`url(#${wipeId})`}
              filter={`url(#${filterId})`}
              textAnchor="middle"
            >
              <text
                x={500}
                y={220}
                fontSize={235}
                letterSpacing="0.02em"
                fill="#b4ff39"
              >
                {firstName}
              </text>
              <text
                x={500}
                y={408}
                fontSize={235}
                letterSpacing="0.02em"
                fill="#f0f2eb"
              >
                {lastName}
              </text>
            </g>

            {/* Stage 2: Sweeping circular light flooding letters solid */}
            <g clipPath={`url(#${clipId})`} textAnchor="middle">
              <text
                x={500}
                y={220}
                fontSize={235}
                letterSpacing="0.02em"
                fill="#b4ff39"
              >
                {firstName}
              </text>
              <text
                x={500}
                y={408}
                fontSize={235}
                letterSpacing="0.02em"
                fill="#f0f2eb"
              >
                {lastName}
              </text>
            </g>
          </svg>
        </div>

        <p className="hero-ink-splash-hint">Click or press any key to skip</p>
      </m.div>
    </LazyMotion>,
    document.body,
  );
}

export default HeroInkSplash;
