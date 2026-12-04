// src/lib/football/formations.ts

export type Formation = string;              // "4-3-3", "4-2-3-1", "3-5-2", ...
export type Side = "home" | "away";

export type Slot = {
  x: number;              // 0–100, horizontal (across pitch width)
  y: number;              // 0–100, vertical (from own goal to opponent goal)
  label: string;          // "GK", "CB", "CDM", "CAM", "ST", ...
  lineIndex: number;      // 0 = GK line (implicit), 1 = defense, 2 = ...
  slotInLine: number;     // index within its line
  playersInLine: number;  // total players in that line
};

/**
 * Parse and validate a formation string.
 * Returns the array of line sizes (excluding GK), or null if invalid.
 *
 * Valid examples:
 *   "4-3-3"    → [4, 3, 3]
 *   "4-2-3-1"  → [4, 2, 3, 1]
 *   "3-5-2"    → [3, 5, 2]
 *   "4-6"      → [4, 6]
 *
 * Invalid:
 *   "4-3-2"    (sum ≠ 10)
 *   "4-3-3-1"  (sum ≠ 10)
 *   "abc"      (not numeric)
 *   "0-5-5"    (a zero-sized line makes no sense)
 *   "4--3-3"   (empty segment)
 */
export const parseFormation = (formation: Formation): number[] | null => {
  const trimmed = formation.trim();
  if (!/^\d+(-\d+)+$/.test(trimmed)) return null;

  const parts = trimmed.split("-").map((p) => parseInt(p, 10));
  if (parts.some((n) => !Number.isInteger(n) || n < 1)) return null;
  if (parts.reduce((a, b) => a + b, 0) !== 10) return null;
  if (parts.length < 2 || parts.length > 5) return null; // 4-6 up to 5 lines is the practical range

  return parts;
};

/**
 * Human-readable labels for each line based on its position in the formation.
 * Line 0 is defense (closest to own GK), line N-1 is attack (closest to opponent goal).
 */
const LABELS_BY_LINE_COUNT: Record<number, string[]> = {
  2: ["DEF", "FWD"],
  3: ["DEF", "MID", "FWD"],
  4: ["DEF", "CDM", "CAM", "FWD"],
  5: ["DEF", "CDM", "MID", "CAM", "FWD"],
};

/**
 * Give each individual slot in a line a sub-label based on its horizontal position.
 * For 4 defenders at y=22: LB, LCB, RCB, RB.
 * For 4 defenders at y=18: LB, CB, CB, RB (the traditional fullback-centre-centre-fullback).
 */
const subLabel = (lineLabel: string, index: number, count: number): string => {
  if (count === 1) return lineLabel;
  if (count === 2) return index === 0 ? `${lineLabel[0]}L` : `${lineLabel[0]}R`;

  // Wider lines: use position-specific prefixes
  const prefixes: Record<string, string[]> = {
    DEF: ["L", "C", "C", "R"],       // LB, CB, CB, RB for a back four
    MID: ["L", "C", "C", "R"],       // LM, CM, CM, RM
    FWD: ["L", "C", "R"],            // LW, ST, RW
    CDM: ["L", "R"],                 // rare, but handles a 2-man CDM line
    CAM: ["L", "C", "R"],            // LW-ish, CAM, RW-ish
  };
  const prefixList = prefixes[lineLabel] ?? Array(count).fill("C");
  const prefix = prefixList[index] ?? "C";

  // Position-specific suffix by line label
  if (lineLabel === "DEF") return prefix === "C" ? "CB" : prefix === "L" ? "LB" : "RB";
  if (lineLabel === "MID") return prefix === "C" ? "CM" : prefix === "L" ? "LM" : "RM";
  if (lineLabel === "FWD") return prefix === "C" ? "ST" : prefix === "L" ? "LW" : "RW";
  if (lineLabel === "CDM") return "CDM";
  if (lineLabel === "CAM") return prefix === "C" ? "CAM" : prefix === "L" ? "LAM" : "RAM";
  return lineLabel;
};

/**
 * Compute evenly-spaced coordinates for each slot of a formation.
 *
 * Coordinate system (matches FormationPitch):
 *   - x: 0–100, across pitch width (left touchline → right touchline)
 *   - y: 0–100, depth from own goal to opponent goal
 *     HOME GK sits at y=90, HOME strikers at y≈25
 *     AWAY GK sits at y=10, AWAY strikers at y≈75
 *
 * Horizontal placement (x):
 *   A line of N players is spread across x=15..85 inclusive, evenly.
 *   That keeps players off the touchlines and off the center spot.
 *
 * Vertical placement (y):
 *   GK:      y = 90 (home) / 10 (away)
 *   Line 1:  y = 72 (home) / 28 (away)   — defenders
 *   Line N:  y = 25 (home) / 75 (away)   — strikers
 *   Lines 2..N-1 are interpolated linearly between 72 and 25 (home).
 */
export const computeFormation = (formation: Formation, side: Side): Slot[] => {
  const lines = parseFormation(formation);
  if (!lines) return []; // invalid formation → caller should validate first

  const isHome = side === "home";
  const slots: Slot[] = [];

  // GK — single slot centered horizontally
  slots.push({
    x: 50,
    y: isHome ? 90 : 10,
    label: "GK",
    lineIndex: 0,
    slotInLine: 0,
    playersInLine: 1,
  });

  const lineCount = lines.length;
  // Home y-values: defense at 72, attack at 25. Away is the mirror (28 → 75).
  const defenseY = isHome ? 72 : 28;
  const attackY  = isHome ? 25 : 75;

  const labelsByLine = LABELS_BY_LINE_COUNT[lineCount] ?? LABELS_BY_LINE_COUNT[3];

  lines.forEach((count, lineIdx) => {
    const progress = lineCount === 1 ? 0.5 : lineIdx / (lineCount - 1);
    const y = defenseY + (attackY - defenseY) * progress;
    const lineLabel = labelsByLine[lineIdx] ?? "MID";

    for (let slotInLine = 0; slotInLine < count; slotInLine++) {
      // Evenly space across 15..85. Single player goes at exactly 50.
      const x =
        count === 1
          ? 50
          : 15 + (70 * slotInLine) / (count - 1);

      slots.push({
        x,
        y,
        label: subLabel(lineLabel, slotInLine, count),
        lineIndex: lineIdx + 1,
        slotInLine,
        playersInLine: count,
      });
    }
  });

  return slots;
};

/**
 * Quick validity check — for UI validation.
 */
export const isValidFormation = (formation: Formation): boolean =>
  parseFormation(formation) !== null;

/**
 * Get the human-readable label for a slot at a given index in the formation.
 * Used by the admin editor to label dropdown rows.
 */
export const getSlotLabels = (formation: Formation): string[] => {
  const slots = computeFormation(formation, "home");
  return slots.map((s) => s.label);
};