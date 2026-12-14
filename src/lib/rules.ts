export const RULES = {

  targetMs: 10_000,

  timeoutMs: 15_000,

  cooldownMs: 500,

  streakWithinMs: 80,
} as const;

export type Verdict =
  | "perfect"
  | "legend"
  | "sharp"
  | "good"
  | "close"
  | "beyond"
  | "timeout";

export interface Attempt {
  id: number;
  elapsedMs: number;

  diffMs: number;
  verdict: Verdict;

  valid: boolean;
}

const TIERS: { verdict: Verdict; withinMs: number }[] = [
  { verdict: "legend", withinMs: 30 },
  { verdict: "sharp", withinMs: 80 },
  { verdict: "good", withinMs: 150 },
  { verdict: "close", withinMs: 300 },
];

export const VERDICT_TITLE: Record<Verdict, string> = {
  perfect: "#kanatlandırııır",
  legend: "efsane",
  sharp: "keskin",
  good: "iyi",
  close: "yakın",
  beyond: "ötesinde",
  timeout: "zaman aşımı",
};

export function judge(id: number, elapsedMs: number): Attempt {
  const diffMs = elapsedMs - RULES.targetMs;
  const base = { id, elapsedMs, diffMs };

  if (elapsedMs >= RULES.timeoutMs) return { ...base, verdict: "timeout", valid: false };

  if (Math.floor(elapsedMs / 10) === RULES.targetMs / 10) {
    return { ...base, verdict: "perfect", valid: true };
  }

  const abs = Math.abs(diffMs);
  const tier = TIERS.find((t) => abs < t.withinMs);
  return { ...base, verdict: tier ? tier.verdict : "beyond", valid: true };
}

export function keepsStreak(a: Attempt): boolean {
  return a.valid && Math.abs(a.diffMs) < RULES.streakWithinMs;
}

export function formatClock(ms: number): string {
  const centis = Math.floor(Math.max(0, ms) / 10);
  const s = Math.floor(centis / 100);
  const c = centis % 100;
  return `${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
}

export function formatPrecise(ms: number): string {
  return (Math.floor(Math.max(0, ms)) / 1000).toFixed(3);
}

