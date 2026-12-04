import React, { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "../../lib/animation/gsap";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";
import type { Match } from "../../lib/data/types";
import { computeFormation } from "../../lib/football/formations";

type FormationType = "4-3-3" | "4-4-2";

interface FormationPitchProps {
  match?: Match;
  /** Real saved lineups for this match. When present, they override the demo. */
  homeLineup?: {
    formation: string;
    players: { id: string; name: string; number: number; x: number; y: number }[];
  };
  awayLineup?: {
    formation: string;
    players: { id: string; name: string; number: number; x: number; y: number }[];
  };
}

/**
 * PITCH GEOMETRY — true 105m × 68m ratio.
 * All markings are derived from these as percentages so they scale perfectly.
 * Pitch is LANDSCAPE: teams attack left ↔ right.
 *   x: 0 (home goal line) → 100 (away goal line)
 *   y: 0 (top touchline)  → 100 (bottom touchline)
 */
const PITCH = {
  aspectRatio: "105 / 68",
  penaltyArea: { length: 16.5 / 105, width: 40.32 / 68 },
  goalArea: { length: 5.5 / 105, width: 18.32 / 68 },
  penaltySpot: { fromGoal: 11 / 105 },
  centerCircleRadius: 9.15 / 68,
  cornerRadius: 1 / 68,
} as const;

const demoSquad = [
  { id: 1, name: "GK", number: 1 },
  { id: 2, name: "RB", number: 2 },
  { id: 3, name: "CB", number: 4 },
  { id: 4, name: "CB", number: 5 },
  { id: 5, name: "LB", number: 3 },
  { id: 6, name: "CM", number: 8 },
  { id: 7, name: "CM", number: 6 },
  { id: 8, name: "CM", number: 10 },
  { id: 9, name: "RW", number: 7 },
  { id: 10, name: "ST", number: 9 },
  { id: 11, name: "LW", number: 11 },
];

const LINE = "rgba(255,255,255,0.55)";
const LINE_W = "clamp(1.5px, 0.25vw, 2.5px)";

const MarkingLine: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { vertical?: boolean }
> = ({ vertical, style, ...rest }) => (
  <div
    {...rest}
    style={{
      position: "absolute",
      background: LINE,
      ...(vertical
        ? { width: LINE_W, height: "100%" }
        : { height: LINE_W, width: "100%" }),
      ...style,
    }}
  />
);

export const FormationPitch: React.FC<FormationPitchProps> = ({ match, homeLineup, awayLineup }) => {
  const [formation, setFormation] = useState<FormationType>("4-3-3");
  const { reducedMotion } = useMotionPreference();
  const playersRef = useRef<(HTMLDivElement | null)[]>([]);

  // Which formation to use for the demo fallback
  const effectiveFormation = homeLineup?.formation ?? awayLineup?.formation ?? formation;

  // Compute or take the real lineup's (x, y) positions
  const effectiveHome = homeLineup?.players ?? computeFormation(effectiveFormation, "home");
  const effectiveAway = awayLineup?.players ?? computeFormation(effectiveFormation, "away");

  const homeTargets = effectiveHome;
  const awayTargets = effectiveAway;

  // Flat list of targets — the GSAP effect indexes into this
  const activeTargets = useMemo(
    () => (match ? [...homeTargets, ...awayTargets] : homeTargets),
    [match, homeTargets, awayTargets]
  );

  // Flat list of players shown on the pitch — real names/numbers when available
  const activeSquad = useMemo(() => {
    if (!match) return demoSquad;

    const buildSide = (
      side: "home" | "away",
      realLineup: FormationPitchProps["homeLineup"],
      computed: typeof homeTargets
    ) => {
      if (realLineup) {
        // Real lineup → use actual players from the saved row
        return realLineup.players.map((p) => ({
          id: `${side}-${p.id}`,
          name: p.name,
          number: p.number,
        }));
      }
      // Demo fallback → label by position from computeFormation's `label`
      return demoSquad.map((p) => {
        const computed_slot = computed[p.id - 1] as { label?: string } | undefined;
        return {
          id: `${side}-${p.id}`,
          name: computed_slot?.label ?? p.name,
          number: p.number,
        };
      });
    };

    return [
      ...buildSide("home", homeLineup, homeTargets),
      ...buildSide("away", awayLineup, awayTargets),
    ];
  }, [match, homeLineup, awayLineup, homeTargets, awayTargets]);

  useEffect(() => {
    if (reducedMotion) {
      playersRef.current.forEach((el, i) => {
        if (!el || !activeTargets[i]) return;
        gsap.set(el, { left: `${activeTargets[i].x}%`, top: `${activeTargets[i].y}%` });
      });
      return;
    }
    playersRef.current.forEach((el, i) => {
      if (!el || !activeTargets[i]) return;
      gsap.to(el, {
        left: `${activeTargets[i].x}%`,
        top: `${activeTargets[i].y}%`,
        duration: 0.8,
        ease: "power3.out",
      });
    });
  }, [formation, match, activeTargets, reducedMotion]);

  const playerSize = "clamp(24px, 3.6vw, 38px)";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        height: "100%",
        minHeight: 0,
      }}
    >
      {match ? (
        <div
          style={{
            marginBottom: "0.75rem",
            fontSize: "0.72rem",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            color: "var(--text-muted)",
            fontFamily: "var(--font-heading)",
            fontWeight: 700,
          }}
        >
          Formation · {effectiveFormation}
        </div>
      ) : (
        <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem" }}>
          {(["4-3-3", "4-4-2"] as FormationType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormation(f)}
              style={{
                background: formation === f ? "var(--gold)" : "rgba(255,255,255,0.1)",
                color: formation === f ? "var(--royal-blue)" : "white",
                border: "none",
                padding: "0.5rem 1.5rem",
                borderRadius: "0.5rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {match && (
        <div
          style={{
            width: "100%",
            maxWidth: "100%",
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "0.5rem",
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            fontFamily: "var(--font-heading)",
            fontWeight: 700,
          }}
        >
          <span style={{ color: "var(--text-muted)" }}>← {match.awayTeam}</span>
          <span style={{ color: "var(--gold)" }}>{match.homeTeam} →</span>
        </div>
      )}

      {/* THE PITCH */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: PITCH.aspectRatio,
          maxHeight: "100%",
          background:
            "repeating-linear-gradient(90deg, #1e5132 0 12.5%, #1a472a 12.5% 25%)",
          borderRadius: "0.5rem",
          border: `solid ${LINE_W} ${LINE}`,
          boxSizing: "border-box",
          overflow: "hidden",
          boxShadow: "inset 0 0 60px rgba(0,0,0,0.55)",
        }}
      >
        <MarkingLine vertical style={{ left: "50%", transform: "translateX(-50%)" }} />

        {/* Center circle */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            height: `${(9.15 / 68) * 2 * 100}%`,
            width: `${(9.15 / 68) * 2 * 100 * (68 / 105)}%`,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        {/* Center spot */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "0.7%",
            aspectRatio: "1",
            minWidth: 5,
            background: LINE,
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />

        {/* LEFT end */}
        <div
          style={{
            position: "absolute",
            top: `${50 - (40.32 / 68) * 50}%`,
            left: 0,
            width: `${(16.5 / 105) * 100}%`,
            height: `${(40.32 / 68) * 100}%`,
            borderTop: `${LINE_W} solid ${LINE}`,
            borderRight: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: `${50 - (18.32 / 68) * 50}%`,
            left: 0,
            width: `${(5.5 / 105) * 100}%`,
            height: `${(18.32 / 68) * 100}%`,
            borderTop: `${LINE_W} solid ${LINE}`,
            borderRight: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${(11 / 105) * 100}%`,
            width: "0.7%",
            aspectRatio: "1",
            minWidth: 5,
            background: LINE,
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${(11 / 105) * 100}%`,
            height: `${(9.15 / 68) * 2 * 100}%`,
            width: `${(9.15 / 68) * 2 * 100 * (68 / 105)}%`,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
            clipPath: `inset(0 0 0 ${((16.5 - 11) / (9.15 * 2)) * 100 + 50}%)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: `${50 - (7.32 / 68) * 50}%`,
            left: `-${(2 / 105) * 100}%`,
            width: `${(2 / 105) * 100}%`,
            height: `${(7.32 / 68) * 100}%`,
            border: `${LINE_W} solid ${LINE}`,
            borderRight: "none",
            boxSizing: "border-box",
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 6px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: `${(1 / 105) * 200 * (68 / 105)}%`,
            aspectRatio: "1",
            borderBottomRightRadius: "100%",
            borderRight: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: `${(1 / 105) * 200 * (68 / 105)}%`,
            aspectRatio: "1",
            borderTopRightRadius: "100%",
            borderRight: `${LINE_W} solid ${LINE}`,
            borderTop: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />

        {/* RIGHT end */}
        <div
          style={{
            position: "absolute",
            top: `${50 - (40.32 / 68) * 50}%`,
            right: 0,
            width: `${(16.5 / 105) * 100}%`,
            height: `${(40.32 / 68) * 100}%`,
            borderTop: `${LINE_W} solid ${LINE}`,
            borderLeft: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: `${50 - (18.32 / 68) * 50}%`,
            right: 0,
            width: `${(5.5 / 105) * 100}%`,
            height: `${(18.32 / 68) * 100}%`,
            borderTop: `${LINE_W} solid ${LINE}`,
            borderLeft: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            right: `${(11 / 105) * 100}%`,
            width: "0.7%",
            aspectRatio: "1",
            minWidth: 5,
            background: LINE,
            borderRadius: "50%",
            transform: "translate(50%, -50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            right: `${(11 / 105) * 100}%`,
            height: `${(9.15 / 68) * 2 * 100}%`,
            width: `${(9.15 / 68) * 2 * 100 * (68 / 105)}%`,
            transform: "translate(50%, -50%)",
            borderRadius: "50%",
            border: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
            clipPath: `inset(0 ${((16.5 - 11) / (9.15 * 2)) * 100 + 50}% 0 0)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: `${50 - (7.32 / 68) * 50}%`,
            right: `-${(2 / 105) * 100}%`,
            width: `${(2 / 105) * 100}%`,
            height: `${(7.32 / 68) * 100}%`,
            border: `${LINE_W} solid ${LINE}`,
            borderLeft: "none",
            boxSizing: "border-box",
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 6px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: `${(1 / 105) * 200 * (68 / 105)}%`,
            aspectRatio: "1",
            borderBottomLeftRadius: "100%",
            borderLeft: `${LINE_W} solid ${LINE}`,
            borderBottom: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: `${(1 / 105) * 200 * (68 / 105)}%`,
            aspectRatio: "1",
            borderTopLeftRadius: "100%",
            borderLeft: `${LINE_W} solid ${LINE}`,
            borderTop: `${LINE_W} solid ${LINE}`,
            boxSizing: "border-box",
          }}
        />

        {/* Players */}
        {activeSquad.map((player, index) => {
          const isAway = String(player.id).startsWith("away-");
          return (
            <div
              key={player.id}
              ref={(el) => {
                playersRef.current[index] = el;
              }}
              style={{
                position: "absolute",
                transform: "translate(-50%, -50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.15rem",
                zIndex: 2,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  width: playerSize,
                  height: playerSize,
                  background: isAway ? "#2C3E5C" : "var(--royal-blue)",
                  border: `2px solid ${isAway ? "#8FA3C4" : "var(--gold)"}`,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  color: "white",
                  fontSize: "clamp(0.6rem, 1.1vw, 0.85rem)",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.55)",
                }}
              >
                {player.number}
              </div>
              <span
                style={{
                  fontSize: "clamp(0.5rem, 0.9vw, 0.65rem)",
                  fontWeight: 700,
                  color: "white",
                  background: "rgba(0,0,0,0.65)",
                  padding: "0.05rem 0.35rem",
                  borderRadius: "0.2rem",
                  whiteSpace: "nowrap",
                  lineHeight: 1.2,
                }}
              >
                {player.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};