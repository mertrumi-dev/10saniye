// Oyunun bütün kuralları burada. UI'dan bağımsız, saf (pure) fonksiyonlar:
// aynı girdi her zaman aynı çıktıyı verir, DOM'a veya React'e dokunmaz.
// Yeni bir "özel kural" eklemek istediğinde ilk bakacağın yer bu dosya.

export const RULES = {
  /** Hedef süre (ms). */
  targetMs: 10_000,
  /** Bu süreye kadar durdurmazsan otomatik "zaman aşımı". */
  timeoutMs: 15_000,
  /** Durdurduktan sonra yeni denemenin başlayabilmesi için bekleme (ms). */
  cooldownMs: 500,
  /** Seriyi (streak) sürdürmek için hedefe en fazla bu kadar uzak olmalısın. */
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
  /** elapsed - target. Negatif = erken, pozitif = geç. */
  diffMs: number;
  verdict: Verdict;
  /** Sıralamaya / en iyi skora sayılır mı? */
  valid: boolean;
}

// Kademeler: |fark| bu değerin altındaysa o kademe. Yukarıdan aşağı kontrol edilir.
const TIERS: { verdict: Verdict; withinMs: number }[] = [
  { verdict: "legend", withinMs: 30 },
  { verdict: "sharp", withinMs: 80 },
  { verdict: "good", withinMs: 150 },
  { verdict: "close", withinMs: 300 },
];

export const VERDICT_TITLE: Record<Verdict, string> = {
  perfect: "#kanatlandırır",
  legend: "#kanatlandırır",
  sharp: "keskin",
  good: "iyi",
  close: "yakın",
  beyond: "ötesinde",
  timeout: "zaman aşımı",
};

/** Geçen süreyi alır, kurallara göre bir Attempt (deneme sonucu) döndürür. */
export function judge(id: number, elapsedMs: number): Attempt {
  const diffMs = elapsedMs - RULES.targetMs;
  const base = { id, elapsedMs, diffMs };

  if (elapsedMs >= RULES.timeoutMs) return { ...base, verdict: "timeout", valid: false };

  // "Tam 10.00" = ekranda görünen değer 10.00. Kronometre gibi aşağı yuvarlarız,
  // yani 10000 ≤ ms < 10010 aralığı kusursuz sayılır.
  if (Math.floor(elapsedMs / 10) === RULES.targetMs / 10) {
    return { ...base, verdict: "perfect", valid: true };
  }

  const abs = Math.abs(diffMs);
  const tier = TIERS.find((t) => abs < t.withinMs);
  return { ...base, verdict: tier ? tier.verdict : "beyond", valid: true };
}

/** Seri devam eder mi? */
export function keepsStreak(a: Attempt): boolean {
  return a.valid && Math.abs(a.diffMs) < RULES.streakWithinMs;
}

/** 9876.4 → "09.87" (kronometre gibi aşağı yuvarlar). */
export function formatClock(ms: number): string {
  const centis = Math.floor(Math.max(0, ms) / 10);
  const s = Math.floor(centis / 100);
  const c = centis % 100;
  return `${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
}

/** 10034.7 → "10.034" */
export function formatPrecise(ms: number): string {
  return (Math.floor(Math.max(0, ms)) / 1000).toFixed(3);
}
