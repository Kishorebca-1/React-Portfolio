import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  RotateCw,
} from "lucide-react";
import "./holographic-business-card.css";

export type CardEffect =
  | "shards"
  | "aurora"
  | "rainbow"
  | "gold"
  | "silver"
  | "cosmos"
  | "stars"
  | "hearts"
  | "shapes";

export interface HolographicBusinessCardProps {
  /** Initial holographic foil preset */
  effect?: CardEffect;
  /** Optional wrapper class name */
  className?: string;
  /** Show compact foil-effect selector bar & flip micro-hint below the card */
  showControls?: boolean;
}

const MAX_TILT = 16;
const HOVER_SCALE = 1.03;
const HOLO_REST = 0.12;

const TILT_SPRING = { stiffness: 180, damping: 18, mass: 0.6 } as const;
const FLIP_SPRING = { stiffness: 140, damping: 18 } as const;

// ISO/IEC 18004 QR Version 4-Q (33x33, 25% ECC) for https://www.linkedin.com/in/kishore-barman-dev
const LINKEDIN_QR_PATH =
  "M0,0h7v1h-7zM8,0h2v1h-2zM11,0h1v1h-1zM14,0h1v1h-1zM16,0h1v1h-1zM18,0h2v1h-2zM22,0h2v1h-2zM26,0h7v1h-7zM0,1h1v1h-1zM6,1h1v1h-1zM8,1h2v1h-2zM12,1h3v1h-3zM17,1h3v1h-3zM23,1h1v1h-1zM26,1h1v1h-1zM32,1h1v1h-1zM0,2h1v1h-1zM2,2h3v1h-3zM6,2h1v1h-1zM8,2h3v1h-3zM13,2h1v1h-1zM15,2h1v1h-1zM19,2h1v1h-1zM22,2h1v1h-1zM26,2h1v1h-1zM28,2h3v1h-3zM32,2h1v1h-1zM0,3h1v1h-1zM2,3h3v1h-3zM6,3h1v1h-1zM8,3h1v1h-1zM10,3h4v1h-4zM18,3h1v1h-1zM22,3h1v1h-1zM26,3h1v1h-1zM28,3h3v1h-3zM32,3h1v1h-1zM0,4h1v1h-1zM2,4h3v1h-3zM6,4h1v1h-1zM8,4h4v1h-4zM13,4h1v1h-1zM19,4h1v1h-1zM21,4h3v1h-3zM26,4h1v1h-1zM28,4h3v1h-3zM32,4h1v1h-1zM0,5h1v1h-1zM6,5h1v1h-1zM11,5h2v1h-2zM14,5h1v1h-1zM19,5h1v1h-1zM21,5h1v1h-1zM23,5h2v1h-2zM26,5h1v1h-1zM32,5h1v1h-1zM0,6h7v1h-7zM8,6h1v1h-1zM10,6h1v1h-1zM12,6h1v1h-1zM14,6h1v1h-1zM16,6h1v1h-1zM18,6h1v1h-1zM20,6h1v1h-1zM22,6h1v1h-1zM24,6h1v1h-1zM26,6h7v1h-7zM8,7h3v1h-3zM12,7h2v1h-2zM17,7h8v1h-8zM1,8h2v1h-2zM4,8h1v1h-1zM6,8h2v1h-2zM9,8h1v1h-1zM11,8h1v1h-1zM13,8h2v1h-2zM17,8h1v1h-1zM20,8h2v1h-2zM23,8h2v1h-2zM26,8h1v1h-1zM28,8h5v1h-5zM1,9h2v1h-2zM5,9h1v1h-1zM7,9h1v1h-1zM9,9h1v1h-1zM12,9h2v1h-2zM16,9h2v1h-2zM21,9h1v1h-1zM24,9h4v1h-4zM31,9h2v1h-2zM3,10h1v1h-1zM6,10h1v1h-1zM8,10h2v1h-2zM11,10h1v1h-1zM15,10h3v1h-3zM20,10h1v1h-1zM22,10h1v1h-1zM24,10h1v1h-1zM26,10h2v1h-2zM30,10h3v1h-3zM0,11h1v1h-1zM5,11h1v1h-1zM7,11h6v1h-6zM14,11h1v1h-1zM16,11h2v1h-2zM20,11h3v1h-3zM24,11h1v1h-1zM26,11h1v1h-1zM28,11h1v1h-1zM32,11h1v1h-1zM0,12h3v1h-3zM4,12h1v1h-1zM6,12h1v1h-1zM8,12h1v1h-1zM11,12h1v1h-1zM14,12h1v1h-1zM16,12h1v1h-1zM18,12h4v1h-4zM23,12h5v1h-5zM29,12h1v1h-1zM31,12h1v1h-1zM0,13h1v1h-1zM5,13h1v1h-1zM8,13h1v1h-1zM10,13h1v1h-1zM12,13h4v1h-4zM20,13h1v1h-1zM22,13h1v1h-1zM25,13h2v1h-2zM29,13h2v1h-2zM32,13h1v1h-1zM4,14h3v1h-3zM9,14h3v1h-3zM15,14h1v1h-1zM17,14h1v1h-1zM21,14h1v1h-1zM25,14h1v1h-1zM27,14h6v1h-6zM4,15h1v1h-1zM8,15h1v1h-1zM11,15h4v1h-4zM16,15h1v1h-1zM19,15h3v1h-3zM23,15h2v1h-2zM26,15h3v1h-3zM31,15h1v1h-1zM0,16h1v1h-1zM3,16h1v1h-1zM5,16h3v1h-3zM11,16h1v1h-1zM14,16h2v1h-2zM19,16h3v1h-3zM24,16h3v1h-3zM2,17h1v1h-1zM4,17h2v1h-2zM9,17h1v1h-1zM11,17h1v1h-1zM13,17h2v1h-2zM16,17h1v1h-1zM20,17h2v1h-2zM26,17h2v1h-2zM31,17h2v1h-2zM0,18h2v1h-2zM3,18h2v1h-2zM6,18h1v1h-1zM8,18h1v1h-1zM10,18h1v1h-1zM14,18h1v1h-1zM16,18h2v1h-2zM21,18h2v1h-2zM30,18h1v1h-1zM32,18h1v1h-1zM1,19h2v1h-2zM5,19h1v1h-1zM7,19h1v1h-1zM10,19h2v1h-2zM13,19h3v1h-3zM17,19h3v1h-3zM21,19h1v1h-1zM24,19h2v1h-2zM27,19h2v1h-2zM1,20h1v1h-1zM5,20h2v1h-2zM8,20h1v1h-1zM10,20h3v1h-3zM16,20h2v1h-2zM19,20h3v1h-3zM24,20h3v1h-3zM29,20h1v1h-1zM31,20h1v1h-1zM1,21h2v1h-2zM5,21h1v1h-1zM8,21h3v1h-3zM12,21h3v1h-3zM17,21h1v1h-1zM24,21h3v1h-3zM30,21h3v1h-3zM0,22h1v1h-1zM2,22h1v1h-1zM5,22h7v1h-7zM15,22h2v1h-2zM18,22h1v1h-1zM20,22h3v1h-3zM24,22h4v1h-4zM31,22h2v1h-2zM1,23h2v1h-2zM5,23h1v1h-1zM8,23h1v1h-1zM11,23h1v1h-1zM13,23h5v1h-5zM20,23h3v1h-3zM26,23h4v1h-4zM31,23h2v1h-2zM0,24h1v1h-1zM4,24h3v1h-3zM10,24h7v1h-7zM18,24h4v1h-4zM24,24h5v1h-5zM31,24h1v1h-1zM8,25h2v1h-2zM11,25h3v1h-3zM17,25h1v1h-1zM20,25h1v1h-1zM24,25h1v1h-1zM28,25h2v1h-2zM31,25h2v1h-2zM0,26h7v1h-7zM8,26h1v1h-1zM10,26h2v1h-2zM15,26h3v1h-3zM20,26h1v1h-1zM23,26h2v1h-2zM26,26h1v1h-1zM28,26h1v1h-1zM30,26h3v1h-3zM0,27h1v1h-1zM6,27h1v1h-1zM9,27h1v1h-1zM11,27h1v1h-1zM13,27h2v1h-2zM19,27h4v1h-4zM24,27h1v1h-1zM28,27h1v1h-1zM32,27h1v1h-1zM0,28h1v1h-1zM2,28h3v1h-3zM6,28h1v1h-1zM8,28h1v1h-1zM13,28h1v1h-1zM15,28h1v1h-1zM17,28h2v1h-2zM20,28h2v1h-2zM24,28h6v1h-6zM31,28h1v1h-1zM0,29h1v1h-1zM2,29h3v1h-3zM6,29h1v1h-1zM9,29h2v1h-2zM17,29h2v1h-2zM20,29h2v1h-2zM24,29h1v1h-1zM28,29h1v1h-1zM30,29h3v1h-3zM0,30h1v1h-1zM2,30h3v1h-3zM6,30h1v1h-1zM8,30h2v1h-2zM14,30h3v1h-3zM18,30h1v1h-1zM23,30h3v1h-3zM28,30h2v1h-2zM32,30h1v1h-1zM0,31h1v1h-1zM6,31h1v1h-1zM8,31h1v1h-1zM10,31h3v1h-3zM17,31h3v1h-3zM21,31h2v1h-2zM24,31h1v1h-1zM26,31h1v1h-1zM28,31h1v1h-1zM31,31h1v1h-1zM0,32h7v1h-7zM10,32h2v1h-2zM20,32h2v1h-2zM23,32h3v1h-3zM28,32h1v1h-1zM31,32h2v1h-2z";

const EFFECT_OPTIONS: ReadonlyArray<{ id: CardEffect; label: string }> = [
  { id: "shards", label: "Shards" },
  { id: "aurora", label: "Aurora" },
  { id: "rainbow", label: "Rainbow" },
  { id: "gold", label: "Gold" },
  { id: "silver", label: "Silver" },
  { id: "cosmos", label: "Cosmos" },
];

function usePointerCssVars(
  normX: MotionValue<number>,
  normY: MotionValue<number>,
  holoSpring: MotionValue<number>
) {
  const px = useTransform(normX, (v) => `${(50 + v * 50).toFixed(2)}%`);
  const py = useTransform(normY, (v) => `${(50 + v * 50).toFixed(2)}%`);
  const mx = useTransform(normX, (v) => v.toFixed(4));
  const my = useTransform(normY, (v) => v.toFixed(4));
  const fx = useTransform(normX, (v) => `${(50 + v * 45).toFixed(2)}%`);
  const holo = useTransform(holoSpring, (v) => v.toFixed(3));

  return { px, py, mx, my, fx, holo };
}

export function HolographicBusinessCard({
  effect = "aurora",
  className = "",
  showControls = true,
}: HolographicBusinessCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeEffect, setActiveEffect] = useState<CardEffect>(effect);
  const [isFlipped, setIsFlipped] = useState(false);

  // Raw pointer motion values (-1..1 centered at 0)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawHolo = useMotionValue(HOLO_REST);
  const rawFlip = useMotionValue(0);

  // Spring-damped physics
  const smoothX = useSpring(rawX, TILT_SPRING);
  const smoothY = useSpring(rawY, TILT_SPRING);
  const scale = useSpring(rawScale, TILT_SPRING);
  const holoSpring = useSpring(rawHolo, TILT_SPRING);
  const flipAngle = useSpring(rawFlip, FLIP_SPRING);

  // 3D tilt angles
  const tiltX = useTransform(smoothY, (v) =>
    shouldReduceMotion ? 0 : -v * MAX_TILT
  );
  const tiltY = useTransform(smoothX, (v) =>
    shouldReduceMotion ? 0 : v * MAX_TILT
  );
  const rotateY = useTransform(
    [tiltY, flipAngle],
    ([t, f]: number[]) => t + f
  );

  // WebKit-safe face opacity swap right at 90 degrees
  const frontOpacity = useTransform(flipAngle, [89.5, 90.5], [1, 0]);
  const backOpacity = useTransform(flipAngle, [89.5, 90.5], [0, 1]);

  // Pointer-reactive CSS custom properties for foil & glare
  const { px, py, mx, my, fx, holo } = usePointerCssVars(
    smoothX,
    smoothY,
    holoSpring
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const xRatio = (event.clientX - rect.left) / rect.width;
      const yRatio = (event.clientY - rect.top) / rect.height;

      const clampedX = Math.max(-1, Math.min(1, xRatio * 2 - 1));
      const clampedY = Math.max(-1, Math.min(1, yRatio * 2 - 1));

      rawX.set(clampedX);
      rawY.set(clampedY);

      const dist = Math.min(1, Math.hypot(clampedX, clampedY));
      rawHolo.set(0.38 + dist * 0.62);
    },
    [rawHolo, rawX, rawY]
  );

  const handlePointerEnter = useCallback(() => {
    if (!shouldReduceMotion) {
      rawScale.set(HOVER_SCALE);
    }
    rawHolo.set(0.65);
  }, [rawHolo, rawScale, shouldReduceMotion]);

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
    rawScale.set(1);
    rawHolo.set(HOLO_REST);
  }, [rawHolo, rawScale, rawX, rawY]);

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => {
      const next = !prev;
      const target = next ? 180 : 0;
      rawFlip.set(target);
      if (shouldReduceMotion) {
        flipAngle.jump(target);
      }
      return next;
    });
  }, [flipAngle, rawFlip, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) {
      flipAngle.jump(isFlipped ? 180 : 0);
    }
  }, [flipAngle, isFlipped, shouldReduceMotion]);

  const handleStageClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if ((event.target as HTMLElement).closest("a, button")) return;
      toggleFlip();
    },
    [toggleFlip]
  );

  const stageStyle = {
    "--px": px,
    "--py": py,
    "--mx": mx,
    "--my": my,
    "--fx": fx,
    "--holo": holo,
  } as unknown as React.CSSProperties;

  return (
    <div className={`hbc-root ${className}`.trim()}>
      <motion.div
        ref={stageRef}
        className={`hbc-stage hbc-effect-${activeEffect}`}
        style={stageStyle}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleStageClick}
      >
        <motion.div
          className="hbc-body"
          style={{
            rotateX: tiltX,
            rotateY,
            scale: shouldReduceMotion ? 1 : scale,
          }}
        >
          {/* ================= FRONT FACE ================= */}
          <motion.div
            className="hbc-face hbc-face-front"
            style={{
              opacity: frontOpacity,
              pointerEvents: isFlipped ? "none" : "auto",
            }}
            aria-hidden={isFlipped}
          >
            <div className="hbc-front-texture" aria-hidden="true" />

            <div className="hbc-front-main">
              <div className="hbc-front-top">
                <span className="hbc-greeting">
                  <span aria-hidden="true">👋</span>
                  <span>Hey, I&apos;m Kishore</span>
                </span>
                <button
                  type="button"
                  className="hbc-flip-badge"
                  aria-pressed={isFlipped}
                  aria-label="Flip business card to back side for contact details and LinkedIn QR code"
                  tabIndex={isFlipped ? -1 : 0}
                  onClick={toggleFlip}
                >
                  <RotateCw size={14} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>

              <div className="hbc-front-center">
                <div className="hbc-front-identity">
                  <h3 className="hbc-display-title">full-stack</h3>
                  <p className="hbc-script-subtitle">developer &amp; builder</p>
                </div>

                <div className="hbc-avatar-frame">
                  <img
                    src="/images/profile.jpg"
                    alt="Kishore Barman portrait"
                    className="hbc-avatar-img"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              </div>
            </div>

            <div className="hbc-front-strip">
              <div className="hbc-location-block">
                <span className="hbc-micro-label">BASED IN</span>
                <span className="hbc-location-row">
                  <MapPin
                    className="hbc-location-icon"
                    strokeWidth={2.3}
                    aria-hidden="true"
                  />
                  <span>WEST BENGAL, INDIA</span>
                </span>
              </div>

              <span className="hbc-domain-pill">
                <Globe
                  className="hbc-domain-icon"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span>kishore.dev ↗</span>
              </span>
            </div>

            <div className="hbc-foil" aria-hidden="true" />
            <div className="hbc-glare" aria-hidden="true" />
            <div className="hbc-rim" aria-hidden="true" />
          </motion.div>

          {/* ================= BACK FACE ================= */}
          <motion.div
            className="hbc-face hbc-face-back"
            style={{
              opacity: backOpacity,
              pointerEvents: isFlipped ? "auto" : "none",
            }}
            aria-hidden={!isFlipped}
          >
            <div className="hbc-back-accent" aria-hidden="true" />

            <button
              type="button"
              className="hbc-flip-badge hbc-flip-badge-back"
              aria-pressed={isFlipped}
              aria-label="Flip business card to front side"
              tabIndex={isFlipped ? 0 : -1}
              onClick={toggleFlip}
            >
              <RotateCw size={13} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div className="hbc-back-content">
              <div className="hbc-back-left">
                <div className="hbc-back-header">
                  <h3 className="hbc-back-name">Kishore Barman</h3>
                  <p className="hbc-back-role">
                    AI-Powered Full-Stack Developer
                  </p>
                  <p className="hbc-back-tagline">
                    Thoughtful apps &amp; web experiences
                  </p>
                </div>

                <div className="hbc-contact-list">
                  <a
                    href="mailto:kishore.barman.dev@gmail.com"
                    className="hbc-contact-row"
                    tabIndex={isFlipped ? 0 : -1}
                  >
                    <span className="hbc-contact-icon-wrap" aria-hidden="true">
                      <Mail className="hbc-contact-icon" strokeWidth={2.1} />
                    </span>
                    <span className="hbc-contact-text">
                      kishore.barman.dev@gmail.com
                    </span>
                  </a>

                  <a
                    href="https://github.com/Kishorebca-1"
                    target="_blank"
                    rel="noreferrer"
                    className="hbc-contact-row"
                    tabIndex={isFlipped ? 0 : -1}
                  >
                    <span className="hbc-contact-icon-wrap" aria-hidden="true">
                      <Github className="hbc-contact-icon" strokeWidth={2.1} />
                    </span>
                    <span className="hbc-contact-text">
                      github.com/Kishorebca-1
                    </span>
                  </a>

                  <a
                    href="https://www.linkedin.com/in/kishore-barman-dev"
                    target="_blank"
                    rel="noreferrer"
                    className="hbc-contact-row"
                    tabIndex={isFlipped ? 0 : -1}
                  >
                    <span className="hbc-contact-icon-wrap" aria-hidden="true">
                      <Linkedin
                        className="hbc-contact-icon"
                        strokeWidth={2.1}
                      />
                    </span>
                    <span className="hbc-contact-text">
                      linkedin.com/in/kishore-barman-dev
                    </span>
                  </a>
                </div>
              </div>

              <div className="hbc-back-right">
                <div className="hbc-qr-box">
                  <svg
                    viewBox="-2 -2 37 37"
                    role="img"
                    aria-label="Scannable QR code for Kishore Barman's LinkedIn profile"
                    className="hbc-qr-img"
                    shapeRendering="crispEdges"
                  >
                    <rect x="-2" y="-2" width="37" height="37" fill="#F3F7FD" />
                    <path d={LINKEDIN_QR_PATH} fill="#0B1B33" />
                  </svg>
                  <div className="hbc-qr-center-badge" aria-hidden="true">
                    <img
                      src="/images/profile.jpg"
                      alt=""
                      className="hbc-qr-center-img"
                      loading="lazy"
                      draggable={false}
                    />
                  </div>
                </div>
                <span className="hbc-qr-caption">Scan for LinkedIn</span>
              </div>
            </div>

            <div className="hbc-foil" aria-hidden="true" />
            <div className="hbc-glare" aria-hidden="true" />
            <div className="hbc-rim" aria-hidden="true" />
          </motion.div>
        </motion.div>
      </motion.div>

      {showControls && (
        <div className="hbc-controls">
          <div
            className="hbc-effect-bar"
            role="group"
            aria-label="Holographic foil finish"
          >
            {EFFECT_OPTIONS.map((opt) => {
              const isActive = activeEffect === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`hbc-effect-btn${isActive ? " is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveEffect(opt.id)}
                >
                  <span
                    className={`hbc-swatch hbc-swatch-${opt.id}`}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="hbc-hint"
            onClick={toggleFlip}
          >
            <RotateCw className="hbc-hint-icon" aria-hidden="true" />
            <span>Hover to tilt · Click to flip</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default HolographicBusinessCard;
