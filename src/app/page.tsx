// Server Component: burada state/klavye yok, sadece statik iskelet.
// İnteraktif kısım <Game /> içinde (client component).

import Game from "@/components/Game";
import { RULES } from "@/lib/rules";

const sec = (ms: number) => (ms / 1000).toFixed(2);

export default function Home() {
  return (
    <main className="page">
      <header className="nav">
        <a className="logo" href="https://kodveotesi.com.tr">
          <span className="logo__kod">kod</span>
          <span className="logo__ve">ve</span>
          <span className="logo__otesi">ötesi</span>
        </a>
        <span className="nav__slash">/</span>
        <span className="nav__app">10saniye</span>
        <a className="nav__link" href="https://kodveotesi.com.tr">
          ana site ↗
        </a>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <span className="chip">
            <i /> Kod ve Ötesi · mini oyun
          </span>

          <h1 className="title">
            <span className="title__num">10</span>
            <span className="title__word">saniye</span>
          </h1>

          <p className="lead">
            Sayaç sıfırdan akar. Sen onu <em>tam</em> {sec(RULES.targetMs)}&apos;
            da durdurursun.
            Kolay mı? Salise salise.
          </p>
        </div>

        <Game />

      </section>

      <footer className="foot">
        <span>36.8969° K, 30.7133° D</span>
        <span>Antalya Bilim Üniversitesi</span>
      </footer>
    </main>
  );
}

