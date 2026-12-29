import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ImageIcon,
  Pause,
  Play,
} from "lucide-react";
import "./ferris-wheel-gallery.css";

export interface FerrisWheelItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  year?: string;
  discipline?: string;
}

export interface FerrisWheelGalleryProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  items: FerrisWheelItem[];
  active?: number;
  defaultActive?: number;
  onActiveChange?: (index: number, item: FerrisWheelItem) => void;
  direction?: "cw" | "ccw";
  autoplay?: boolean;
  interval?: number;
  ref?: React.Ref<HTMLElement>;
}

const TURN_MS = 650;
const SWAY_MS = 340;
const RIM_LIGHTS = 24;
const SWING_KEYFRAMES = [0, -2.6, 0, 1.7, 0, -0.9, 0, 0.35, 0];
const DRAG_THRESHOLD_PX = 6;
const WHEEL_COOLDOWN_MS = 280;

function normalizeIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function shortestDelta(from: number, to: number, length: number): number {
  if (length <= 0) return 0;
  let diff = (((to - from) % length) + length) % length;
  if (diff > length / 2) diff -= length;
  return diff;
}

function springEase(t: number): number {
  const tail = t - 1;
  return 1 + 2.2 * tail ** 3 + 1.2 * tail ** 2;
}

function sampleSwing(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (SWING_KEYFRAMES.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = SWING_KEYFRAMES[idx] ?? 0;
  const b = SWING_KEYFRAMES[Math.min(idx + 1, SWING_KEYFRAMES.length - 1)] ?? 0;
  return a + (b - a) * frac;
}

interface PhotoProps {
  src: string;
  alt: string;
  eager?: boolean;
  className?: string;
}

const Photo: React.FC<PhotoProps> = ({ src, alt, eager = false, className }) => {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    setState("loading");
  }, [src]);

  return (
    <div
      className={className ? `fwg-photo ${className}` : "fwg-photo"}
      data-photo-state={state}
    >
      {state === "loading" && (
        <div
          className="fwg-photo-skeleton"
          data-photo-skeleton=""
          aria-hidden="true"
        />
      )}

      {state === "error" ? (
        <div className="fwg-photo-error">
          <ImageIcon aria-hidden="true" />
          <span>{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className="fwg-photo-img"
        />
      )}
    </div>
  );
};

export function FerrisWheelGallery({
  items,
  active,
  defaultActive = 0,
  onActiveChange,
  direction = "cw",
  autoplay = false,
  interval = 2600,
  className,
  ref,
  onKeyDown,
  onFocusCapture,
  ...rest
}: FerrisWheelGalleryProps) {
  const count = items.length;
  const isControlled = active !== undefined;

  const [internalActive, setInternalActive] = useState<number>(() =>
    normalizeIndex(defaultActive, count)
  );
  const currentIndex = isControlled
    ? normalizeIndex(active, count)
    : normalizeIndex(internalActive, count);

  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoplay);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const stepAngle = useMemo(() => (count > 0 ? 360 / count : 0), [count]);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const gondolaAnchorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const gondolaSwayRefs = useRef<Array<HTMLDivElement | null>>([]);
  const previousRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);

  const wheelAngleRef = useRef<number>(
    count > 0 ? -(currentIndex * (360 / count)) : 0
  );
  const activeIndexRef = useRef<number>(currentIndex);
  const rafRef = useRef<number | null>(null);
  const lastWheelEventRef = useRef<number>(0);

  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startAngle: number;
    moved: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startAngle: 0,
    moved: false,
  });

  useEffect(() => {
    setIsPlaying(autoplay);
  }, [autoplay]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const applyWheelTransform = useCallback(
    (angle: number, swayDeg: number) => {
      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${angle}deg)`;
      }
      for (let i = 0; i < count; i++) {
        const anchor = gondolaAnchorRefs.current[i];
        if (anchor) {
          anchor.style.transform = `translate(-50%, -50%) rotate(${-angle}deg)`;
        }
        const swayEl = gondolaSwayRefs.current[i];
        if (swayEl) {
          swayEl.style.transform = `rotate(${swayDeg}deg)`;
        }
      }
    },
    [count]
  );

  // Initial transform paint
  useEffect(() => {
    applyWheelTransform(wheelAngleRef.current, 0);
  }, [applyWheelTransform]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerDetailCrossfade = useCallback(() => {
    if (reducedMotion) return;
    if (previousRef.current) {
      previousRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 320,
        easing: "ease-out",
        fill: "forwards",
      });
    }
    if (photoRef.current) {
      photoRef.current.animate(
        [
          { opacity: 0, transform: "scale(1.03)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        {
          duration: 380,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        }
      );
    }
    if (captionRef.current) {
      captionRef.current.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 320,
          easing: "ease-out",
          fill: "forwards",
        }
      );
    }
  }, [reducedMotion]);

  const animateToAngle = useCallback(
    (targetAngle: number, nextIndex: number, notify: boolean) => {
      stopAnimation();
      const prevIdx = activeIndexRef.current;
      const startAngle = wheelAngleRef.current;
      const deltaAngle = targetAngle - startAngle;

      if (prevIdx !== nextIndex) {
        setPreviousIndex(prevIdx);
        triggerDetailCrossfade();
      }

      activeIndexRef.current = nextIndex;
      if (!isControlled) {
        setInternalActive(nextIndex);
      }
      if (notify && items[nextIndex]) {
        onActiveChange?.(nextIndex, items[nextIndex]);
      }

      if (reducedMotion || Math.abs(deltaAngle) < 0.01) {
        wheelAngleRef.current = targetAngle;
        applyWheelTransform(targetAngle, 0);
        return;
      }

      const dirSign = Math.sign(deltaAngle) || 1;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;

        if (elapsed < TURN_MS) {
          const t = elapsed / TURN_MS;
          const eased = springEase(t);
          const angle = startAngle + deltaAngle * eased;
          wheelAngleRef.current = angle;
          const sway = dirSign * sampleSwing(t * 0.55) * 2.2;
          applyWheelTransform(angle, sway);
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        const swayElapsed = elapsed - TURN_MS;
        if (swayElapsed < SWAY_MS) {
          const st = swayElapsed / SWAY_MS;
          wheelAngleRef.current = targetAngle;
          const sway = dirSign * sampleSwing(0.55 + st * 0.45) * 2.2;
          applyWheelTransform(targetAngle, sway);
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        wheelAngleRef.current = targetAngle;
        applyWheelTransform(targetAngle, 0);
        rafRef.current = null;
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [
      applyWheelTransform,
      isControlled,
      items,
      onActiveChange,
      reducedMotion,
      stopAnimation,
      triggerDetailCrossfade,
    ]
  );

  // Sync controlled `active` prop changes
  useEffect(() => {
    if (!isControlled || count === 0) return;
    if (currentIndex !== activeIndexRef.current) {
      const deltaSteps = shortestDelta(
        activeIndexRef.current,
        currentIndex,
        count
      );
      const targetAngle = wheelAngleRef.current - deltaSteps * stepAngle;
      animateToAngle(targetAngle, currentIndex, false);
    }
  }, [animateToAngle, count, currentIndex, isControlled, stepAngle]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      const normalized = normalizeIndex(nextIndex, count);
      const deltaSteps = shortestDelta(
        activeIndexRef.current,
        normalized,
        count
      );
      const targetAngle = wheelAngleRef.current - deltaSteps * stepAngle;
      animateToAngle(targetAngle, normalized, true);
    },
    [animateToAngle, count, stepAngle]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (count === 0) return;
      const nextIndex = normalizeIndex(activeIndexRef.current + delta, count);
      const targetAngle = wheelAngleRef.current - delta * stepAngle;
      animateToAngle(targetAngle, nextIndex, true);
    },
    [animateToAngle, count, stepAngle]
  );

  // Autoplay timer
  useEffect(() => {
    if (!isPlaying || count <= 1 || isDragging) return;
    const stepDir = direction === "ccw" ? -1 : 1;
    const id = window.setInterval(() => {
      stepBy(stepDir);
    }, Math.max(800, interval));
    return () => window.clearInterval(id);
  }, [count, direction, interval, isDragging, isPlaying, stepBy]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || count === 0) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToIndex(count - 1);
      }
    },
    [count, goToIndex, onKeyDown, stepBy]
  );

  const handleFocusCapture = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      onFocusCapture?.(e);
    },
    [onFocusCapture]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      const dominant =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(dominant) < 12) return;

      const now = performance.now();
      if (now - lastWheelEventRef.current < WHEEL_COOLDOWN_MS) return;
      lastWheelEventRef.current = now;

      e.preventDefault();
      stepBy(dominant > 0 ? 1 : -1);
    },
    [count, stepBy]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      stopAnimation();
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startAngle: wheelAngleRef.current,
        moved: false,
      };
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [count, stopAnimation]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (drag.pointerId !== e.pointerId || count <= 1) return;
      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) >= DRAG_THRESHOLD_PX) {
        drag.moved = true;
      }
      if (!drag.moved) return;

      const nextAngle = drag.startAngle + dx * 0.3;
      wheelAngleRef.current = nextAngle;
      applyWheelTransform(nextAngle, 0);
    },
    [applyWheelTransform, count]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (drag.pointerId !== e.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      drag.pointerId = null;
      setIsDragging(false);

      if (!drag.moved || count <= 1) return;
      const rawSteps = Math.round(-wheelAngleRef.current / stepAngle);
      const snappedAngle = -rawSteps * stepAngle;
      const snappedIndex = normalizeIndex(rawSteps, count);
      animateToAngle(snappedAngle, snappedIndex, true);
    },
    [animateToAngle, count, stepAngle]
  );

  if (count === 0) {
    return (
      <div className={className ? `fwg-empty ${className}` : "fwg-empty"}>
        No items to display.
      </div>
    );
  }

  const activeItem = items[currentIndex];
  const prevItem = previousIndex !== null ? items[previousIndex] : null;
  const paddedCount = String(count).padStart(2, "0");
  const paddedCurrent = String(currentIndex + 1).padStart(2, "0");

  return (
    <section
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={rest["aria-label"] ?? "Ferris wheel gallery"}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onFocusCapture={handleFocusCapture}
      className={className ? `fwg-root ${className}` : "fwg-root"}
      {...rest}
    >
      <div className="fwg-grid">
        {/* Left: Ferris Wheel Stage */}
        <div className="fwg-stage-col">
          <div className="fwg-onview" aria-hidden="true">
            <span>ON VIEW</span>
            <ChevronDown className="fwg-onview-icon" />
          </div>

          <div
            className="fwg-stage"
            data-dragging={isDragging ? "true" : "false"}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            {/* A-frame support SVG */}
            <svg
              viewBox="0 0 400 400"
              className="fwg-aframe"
              aria-hidden="true"
            >
              <path d="M200 184 146 362M200 184 254 362M124 362H276" />
            </svg>

            {/* Rotating wheel */}
            <div ref={wheelRef} className="fwg-wheel">
              <div className="fwg-wheel-inner-ring" aria-hidden="true" />

              {/* 24 rim lights */}
              {Array.from({ length: RIM_LIGHTS }).map((_, i) => {
                const deg = (i * 360) / RIM_LIGHTS;
                const rad = ((deg - 90) * Math.PI) / 180;
                const left = 50 + 50 * Math.cos(rad);
                const top = 50 + 50 * Math.sin(rad);
                return (
                  <span
                    key={i}
                    aria-hidden="true"
                    className="fwg-rim-light"
                    data-lit={i % 3 === 0 ? "true" : "false"}
                    style={{ left: `${left}%`, top: `${top}%` }}
                  />
                );
              })}

              {/* Spokes & upright counter-rotated gondolas */}
              {items.map((item, idx) => {
                const itemAngle = idx * stepAngle;
                const isActive = idx === currentIndex;
                const rad = ((itemAngle - 90) * Math.PI) / 180;
                const leftPct = 50 + 50 * Math.cos(rad);
                const topPct = 50 + 50 * Math.sin(rad);

                return (
                  <React.Fragment key={item.id}>
                    <div
                      aria-hidden="true"
                      className="fwg-spoke"
                      data-active={isActive ? "true" : "false"}
                      style={{ transform: `rotate(${itemAngle - 90}deg)` }}
                    />

                    <div
                      ref={(el) => {
                        gondolaAnchorRefs.current[idx] = el;
                      }}
                      className="fwg-gondola-anchor"
                      data-active={isActive ? "true" : "false"}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                      }}
                    >
                      <div
                        ref={(el) => {
                          gondolaSwayRefs.current[idx] = el;
                        }}
                        className="fwg-gondola-sway"
                      >
                        <button
                          type="button"
                          className="fwg-gondola-btn"
                          data-active={isActive ? "true" : "false"}
                          aria-label={`${item.title}${
                            item.year ? ` (${item.year})` : ""
                          }`}
                          aria-current={isActive ? "true" : undefined}
                          onClick={() => {
                            if (!dragRef.current.moved) {
                              goToIndex(idx);
                            }
                          }}
                        >
                          <Photo
                            src={item.src}
                            alt={item.alt}
                            eager={isActive}
                          />
                        </button>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Center Hub */}
            <div className="fwg-hub" aria-hidden="true">
              <span className="fwg-hub-count">{paddedCount}</span>
              <span className="fwg-hub-label">CERTS</span>
            </div>
          </div>
        </div>

        {/* Right: Active Item Detail Panel */}
        <div className="fwg-detail-col">
          <div className="fwg-preview-frame">
            {prevItem && (
              <div
                ref={previousRef}
                className="fwg-preview-layer fwg-preview-prev"
                aria-hidden="true"
              >
                <Photo src={prevItem.src} alt={prevItem.alt} />
              </div>
            )}
            <div
              ref={photoRef}
              className="fwg-preview-layer fwg-preview-curr"
            >
              <Photo
                src={activeItem.src}
                alt={activeItem.alt}
                eager
              />
            </div>
          </div>

          <div ref={captionRef} className="fwg-caption" aria-live="polite">
            <div className="fwg-meta">
              {activeItem.year && (
                <span className="fwg-meta-year">{activeItem.year}</span>
              )}
              {activeItem.year && activeItem.discipline && (
                <span aria-hidden="true">·</span>
              )}
              {activeItem.discipline && <span>{activeItem.discipline}</span>}
            </div>
            <h3 className="fwg-title">{activeItem.title}</h3>
          </div>

          <div className="fwg-controls">
            <div className="fwg-btn-group">
              <button
                type="button"
                className="fwg-icon-btn"
                onClick={() => stepBy(-1)}
                aria-label="Previous item"
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className="fwg-icon-btn"
                onClick={() => stepBy(1)}
                aria-label="Next item"
              >
                <ArrowRight aria-hidden="true" />
              </button>
              {count > 1 && (
                <button
                  type="button"
                  className="fwg-icon-btn"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? "Pause autoplay" : "Play autoplay"}
                  aria-pressed={isPlaying}
                >
                  {isPlaying ? (
                    <Pause aria-hidden="true" />
                  ) : (
                    <Play aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            <div className="fwg-counter">
              <span className="fwg-counter-current">{paddedCurrent}</span> /{" "}
              {paddedCount}
            </div>
          </div>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        Showing {currentIndex + 1} of {count}: {activeItem.title}
      </span>
    </section>
  );
}

export default FerrisWheelGallery;
