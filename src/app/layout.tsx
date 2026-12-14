import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// kodveotesi.com.tr ile aynı 3 font. next/font onları build sırasında indirip
// kendi sunucumuzdan servis eder (Google'a istek gitmez) ve CSS değişkeni olarak verir.
const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
});
const serif = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});
const sans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "10 saniye — Kod ve Ötesi",
  description: "Kronometreyi tam 10.00'da durdurabilir misin? Kod ve Ötesi mini oyunu.",
};

export const viewport: Viewport = {
  themeColor: "#0f1115",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${mono.variable} ${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}

