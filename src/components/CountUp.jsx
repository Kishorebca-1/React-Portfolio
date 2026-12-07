import { useEffect, useRef, useState } from "react";

/** Count a small statistic up once when it becomes visible. */
export default function CountUp({ value, duration = 1400 }) {
  const valueText = String(value);
  const target = Number.parseInt(valueText.match(/^\d+/)?.[0] ?? "0", 10);
  const suffix = valueText.replace(/^\d+/, "");
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (started || !ref.current) return;

    if (typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion || !Number.isFinite(target) || duration <= 0) {
      setCount(target);
      return;
    }

    let frame;
    let startTime;
    const animate = (time) => {
      if (startTime === undefined) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(target * eased));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [duration, started, target]);

  return (
    <strong ref={ref} aria-label={`${target}${suffix}`}>
      {started ? count : 0}
      {suffix}
    </strong>
  );
}
