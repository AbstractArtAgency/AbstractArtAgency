import type { Metadata } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getMedia } from "@/src/lib/media.server";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["italic", "normal"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AbstractArt - Agencja marketingowa",
  description:
    "Agencja tworząca nowoczesne strony internetowe i kampanie marketingowe. Projektujemy, kodujemy i skalujemy marki online.",
};

// tła z CSS (bg-hero, bg-cta, ziarno papieru) — z Vercel Blob, gdy są wgrane jako brand/*; inaczej zostają z globals.css
const brandBackgroundSlots = [
  ["--background-image-hero", "brand/hero-bg"],
  ["--background-image-cta", "brand/cta-bg"],
  ["--background-image-paper-grain", "brand/paper-grain"],
] as const;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { media } = await getMedia();
  const brandBackgrounds = Object.fromEntries(
    brandBackgroundSlots.flatMap(([variable, slot]) => {
      const url = media(slot);
      return url ? [[variable, `url("${url}")`]] : [];
    }),
  ) as React.CSSProperties;

  return (
    <html
      lang="pl"
      className={`scroll-smooth bg-coal antialiased ${archivo.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
      style={brandBackgrounds}
    >
      <body className="min-h-screen bg-coal font-sans text-bone">{children}</body>
    </html>
  );
}
