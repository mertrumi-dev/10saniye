"use client";

// Oyunun interaktif kısmı. "use client" → bu component tarayıcıda çalışır
// (klavye dinlemek, zaman ölçmek için gerekli). Sayfanın geri kalanı server'da render olur.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  RULES,
  VERDICT_TITLE,
  judge,
  keepsStreak,
  formatClock,
  formatPrecise,
  type Attempt,
} from "@/lib/rules";

// Oyun bir "state machine": her an bu 3 durumdan birindedir.
//   idle ──SPACE──▶ running ──SPACE / timeout──▶ result ──SPACE──▶ running
type Phase = "idle" | "running" | "result";

const BEST_KEY = "10saniye:best";

export default function Game() {
  // --- React state: değişince ekran yeniden çizilir (saniyede birkaç kez, sorun yok)
  const [phase, setPhase] = useState<Phase>("idle");
  const [last, setLast] = useState<Attempt | null>(null);
  const [history, setHistory] = useState<Attempt[]>([]);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<Attempt | null>(null);

  // --- Ref'ler: değişince render tetiklemez. Her karede değişen şeyler burada.
  const phaseRef = useRef<Phase>("idle");
  // event listener'ın en güncel phase'i okuyabilmesi için
  const startRef = useRef(0); // başlangıç zaman damgası (performance.now() saati)
  const stoppedAtRef = useRef(0);
  const idRef = useRef(0);
  const clockRef = useRef<HTMLSpanElement>(null);
  const keyRef = useRef<HTMLSpanElement>(null);

  // En iyi skoru tarayıcı hafızasından (localStorage) yükle. Sadece ilk açılışta.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- dış kaynaktan tek seferlik okuma
      if (raw) setBest(JSON.parse(raw) as Attempt);
    } catch {
      /* gizli sekme vb. — en iyi skor olmadan devam */
    }
  }, []);

  const start = useCallback((t: number) => {
    startRef.current = t;
    phaseRef.current = "running";
    setPhase("running");
  }, []);

  const stop = useCallback((t: number) => {
    const attempt = judge(++idRef.current, t - startRef.current);
    phaseRef.current = "result";
    stoppedAtRef.current = performance.now();

    setPhase("result");
    setLast(attempt);
    setHistory((h) => [attempt, ...h].slice(0, 8));
    setStreak((s) => (keepsStreak(attempt) ? s + 1 : 0));
    setBest((b) => {
      if (!attempt.valid) return b;
      if (b && Math.abs(b.diffMs) <= Math.abs(attempt.diffMs)) return b;
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(attempt));
      } catch {}
      return attempt;
    });
  }, []);

  const cancel = useCallback(() => {
    phaseRef.current = "idle";
    setPhase("idle");
  }, []);

  // Tek giriş noktası: klavye de dokunma da buraya gelir.
  // t = olayın gerçekleştiği an (event.timeStamp). Handler'ın çalıştığı an değil!
  const press = useCallback(
    (t: number) => {
      const p = phaseRef.current;
      if (p === "running") return stop(t);
      if (p === "result" && performance.now() - stoppedAtRef.current < RULES.cooldownMs) return;
      start(t);
    },
    [start, stop],
  );

  // --- Animasyon döngüsü: sadece "running" iken yaşar.
  // Her karede DOM'a doğrudan yazar; React render'ı yok → akıcı 60/120 fps.
  useEffect(() => {
    if (phase !== "running") return;
    let frame = 0;
    const loop = () => {
      const elapsed = performance.now() - startRef.current;
      if (clockRef.current) clockRef.current.textContent = formatClock(elapsed);
      if (elapsed >= RULES.timeoutMs) {
        stop(startRef.current + RULES.timeoutMs);
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    // cleanup: phase değişince (durdurunca) döngüyü öldür
    return () => cancelAnimationFrame(frame);
  }, [phase, stop]);

  // --- Klavye: window'a bir kez abone ol, component kaldırılınca aboneliği bırak.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault(); // sayfanın kaymasını / buton tıklamasını engelle
        keyRef.current?.classList.add("is-down");
        if (e.repeat) return; // basılı tutunca tekrar tekrar tetiklenmesin
        press(e.timeStamp);
      } else if (e.code === "Escape" && phaseRef.current === "running") {
        cancel();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      keyRef.current?.classList.remove("is-down");
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [press, cancel]);

  const verdict = phase === "result" && last ? last.verdict : undefined;
  const staticClock =
    phase === "result" && last ? formatClock(Math.min(last.elapsedMs, RULES.timeoutMs)) : "00.00";

  // İki versiyon render edilir;
  CSS (hover: none) ile dokunmatik cihazda "dokun" görünür.
  const key = (
    <>
      <span className="on-key">SPACE</span>
      <span className="on-touch">dokun</span>
    </>
  );
  const prompt =
    phase === "idle" ? (
      <>başlamak için {key}</>
    ) : phase === "running" ? (
      <>
        durdurmak için {key}
        <span className="on-key"> · iptal ESC</span>
      </>
    ) : (
      <>tekrar için {key}</>
    );

  return (
    <div className="game" data-phase={phase} data-verdict={verdict}>
      <div className="sun" aria-hidden />

      <div
        className="term"
        onPointerDown={(e) => {
          if (e.button === 0) press(e.timeStamp);
        }}
      >
        <div className="term__bar">
          <span className="term__dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span className="term__path">~/kod-ve-otesi/10-saniye</span>
          <span className="term__state">{phase === "running" ? "● rec" : phase}</span>
        </div>

        <div className="term__body">
          <div className="clock" aria-label="süre">
            {phase === "running" ? (
              // Bu span'in içeriğini döngü yazıyor. key: her denemede sıfırdan oluşsun.
              <span ref={clockRef} key={`live-${last?.id ?? 0}`} className="clock__live">
                00.00
              </span>
            ) : (
              <span key={`static-${last?.id ?? 0}`} className="clock__static">
                {staticClock}
              </span>
            )}
          </div>

          <div className="verdict" aria-live="polite">
            {verdict && <span className="verdict__title">{VERDICT_TITLE[verdict]}</span>}
          </div>

          <p className="prompt">
            <span className="prompt__sign">$</span> {prompt}
            <span className="prompt__caret" aria-hidden />
          </p>
        </div>

        <span ref={keyRef} className="keycap" aria-hidden>
          <span className="on-key">space</span>
          <span className="on-touch">dokun</span>
        </span>
      </div>

      <dl className="stats">
        <div>
          <dt>en iyi</dt>
          <dd>{best ? formatPrecise(best.elapsedMs) : "—"}</dd>
        </div>
        <div>
          <dt>seri</dt>
          <dd className={streak > 0 ? "is-hot" : undefined}>{streak}</dd>
        </div>
        <div>
          <dt>deneme</dt>
          <dd>{last?.id ?? 0}</dd>
        </div>
      </dl>

      {history.length > 0 && (
        <ol className="history" aria-label="son denemeler">
          {history.map((a) => (
            <li key={a.id} data-verdict={a.verdict}>
              {a.valid ? formatPrecise(a.elapsedMs) : VERDICT_TITLE[a.verdict]}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

