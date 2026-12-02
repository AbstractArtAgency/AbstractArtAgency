import type { StaticImageData } from "next/image";
import type { BrandImage, mediaLibrary } from "./media";

export type FeaturedWork = {
  /** etykieta w lewym górnym rogu karty */
  category: string;
  /** nazwa klienta / projektu */
  client: string;
  /** krótki opis projektu i wynik */
  summary: string;
  year: string;
  /** pionowa (4:5) albo pozioma (16:10) karta */
  orientation: "portrait" | "landscape";
  /** lekki obrót karty w stopniach — każda pozycja leży trochę inaczej */
  rotate: number;
  /**
   * Opcjonalne zdjęcie używane przed dodaniem pliku do `media/featured/<usługa>`.
   */
  image: string | StaticImageData | null;
  /** gradient pokazywany zamiast obrazka */
  fallback: BrandImage;
};

/** Jedna przykładowa realizacja na każdą usługę (klucz = slug z src/lib/capabilities.ts). */
export const featuredWork: Record<string, FeaturedWork> = {
  "social-media": {
    category: "Social media",
    client: "Bailla Party",
    summary: "Videorelacja z imprezy",
    year: "2026",
    orientation: "portrait",
    rotate: 3,
    image: null,
    fallback: "gradient-red",
  },
  "strony-www": {
    category: "Strona WWW",
    client: "RN Serwis Elektroniki",
    summary: "Stworzenie strony www w celu pozyskania klientów",
    year: "2026",
    orientation: "landscape",
    rotate: -2,
    image: null,
    fallback: "gradient-orange",
  },
  pozycjonowanie: {
    category: "SEO",
    client: "RN Serwis Elektroniki",
    summary: "Poprawa widoczności strony pod zprecyzowane wyszukiwanie",
    year: "2026",
    orientation: "landscape",
    rotate: 2,
    image: null,
    fallback: "gradient-wine",
  },
  "kampanie-ads": {
    category: "Kampanie Ads",
    client: "[Nazwa klienta]",
    summary: "[Krótki opis projektu i wynik]",
    year: "2026",
    orientation: "portrait",
    rotate: -3,
    image: null,
    fallback: "gradient-red",
  },
  branding: {
    category: "Branding",
    client: "AbstractArt",
    summary: "Projekt identyfikacji wizualnej dla naszej marki",
    year: "2026",
    orientation: "landscape",
    rotate: 4,
    image: null,
    fallback: "gradient-orange",
  },
};

export function getFeaturedWork(slug: string, { mediaFile, brandImage }: ReturnType<typeof mediaLibrary>) {
  const work = featuredWork[slug];
  if (!work) return null;
  return { ...work, file: mediaFile(`featured/${slug}`), fallback: brandImage(work.fallback) };
}
