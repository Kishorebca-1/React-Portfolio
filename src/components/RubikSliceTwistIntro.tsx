import { useEffect, useState } from "react";

interface RubikSliceTwistIntroProps {
  onComplete: () => void;
  durationMs?: number;
}

const GRID = 3;
const TOTAL_CELLS = GRID * GRID;

const CELL_COLORS = [
  "#6C8EF5",
  "#4DBA8F",
  "#F2A65A",
  "#E3E5EA",
  "#2A2E36",
  "#6C8EF5",
  "#F2A65A",
  "#4DBA8F",
  "#1C1F25",
];

/**
 * 3D Rubik's-cube-inspired slice-and-twist intro animation that plays
 * when navigating to the Contact/Connect page, then reveals the page.
 */
export default function RubikSliceTwistIntro({
  onComplete,
  durationMs = 2400,
}: RubikSliceTwistIntroProps) {
  const [phase, setPhase] = useState<"twist" | "settle" | "exit">("twist");

  useEffect(() => {
    const settleTimer = window.setTimeout(() => setPhase("settle"), durationMs * 0.52);
    const exitTimer = window.setTimeout(() => setPhase("exit"), durationMs * 0.82);
    const doneTimer = window.setTimeout(onComplete, durationMs);

    return () => {
      window.clearTimeout(settleTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      role="dialog"
      aria-label="Opening connection page"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg, #0d0f14)",
        color: "var(--text, #f6f7f9)",
        opacity: phase === "exit" ? 0 : 1,
        transform: phase === "exit" ? "scale(1.04)" : "scale(1)",
        transition: "opacity 420ms ease, transform 420ms ease",
        perspective: "1100px",
      }}
    >
      <div
        style={{
          width: "min(280px, 68vw)",
          aspectRatio: "1 / 1",
          display: "grid",
          gridTemplateColumns: `repeat(${GRID}, 1fr)`,
          gap: "10px",
          transformStyle: "preserve-3d",
          transform:
            phase === "twist"
              ? "rotateX(22deg) rotateY(-28deg) rotateZ(-6deg) scale(0.92)"
              : "rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)",
          transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {Array.from({ length: TOTAL_CELLS }).map((_, idx) => {
          const row = Math.floor(idx / GRID);
          const col = idx % GRID;
          const isMiddleRow = row === 1;
          const isMiddleCol = col === 1;

          let tileTransform = "translate3d(0, 0, 0) rotateY(0deg) rotateX(0deg)";
          if (phase === "twist") {
            if (isMiddleRow) {
              tileTransform = `translate3d(${(col - 1) * 18}px, 0, 28px) rotateY(90deg)`;
            } else if (isMiddleCol) {
              tileTransform = `translate3d(0, ${(row - 1) * 18}px, -18px) rotateX(-90deg)`;
            } else {
              tileTransform = `translate3d(${(col - 1) * 8}px, ${(row - 1) * 8}px, 12px) rotateZ(${
                (idx % 2 === 0 ? 1 : -1) * 14
              }deg)`;
            }
          }

          return (
            <div
              key={idx}
              style={{
                borderRadius: "14px",
                background: CELL_COLORS[idx],
                border: "1px solid rgba(255,255,255,0.14)",
                boxShadow: "0 14px 30px rgba(0,0,0,0.28)",
                transform: tileTransform,
                transition: `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 35}ms`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: idx === 3 ? "#1C1F25" : "#FFFFFF",
              }}
            >
              {idx === 4 ? "CONNECT" : ""}
            </div>
          );
        })}
      </div>

      <p
        style={{
          marginTop: "28px",
          fontSize: "0.85rem",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          opacity: phase === "exit" ? 0 : 0.72,
          transition: "opacity 300ms ease",
        }}
      >
        Connecting…
      </p>

      <button
        type="button"
        onClick={onComplete}
        style={{
          marginTop: "14px",
          padding: "6px 14px",
          borderRadius: "999px",
          border: "1px solid rgba(255,255,255,0.2)",
          background: "transparent",
          color: "inherit",
          fontSize: "0.75rem",
          cursor: "pointer",
          opacity: 0.7,
        }}
      >
        Skip
      </button>
    </div>
  );
}
