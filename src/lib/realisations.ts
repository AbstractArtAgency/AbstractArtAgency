import type { BrandImage, ContentMedia } from "./media";

export type RealisationSummary = {
  /** adres podstrony: /realisations/[slug] */
  slug: string;
  title: string;
  client: string;
  /** slug usługi z src/lib/capabilities.ts — po nim filtrujemy listę */
  capability: string;
  year: string;
  /** krótki opis projektu i wynik */
  summary: string;
  /** główne zdjęcie lub film: tło po hoverze i okładka podstrony */
  cover: ContentMedia | null;
  fallback: string;
  /** opcjonalny link do efektu na żywo */
  url?: string;
};

export type Realisation = RealisationSummary & { gallery: ContentMedia[] };

type LocalRealisation = Omit<RealisationSummary, "cover" | "fallback"> & { fallback: BrandImage };

export const localRealisations: LocalRealisation[] = [
  {
    slug: "rn-serwis-elektroniki",
    title: "RN Serwis Elektroniki",
    client: "RN Serwis Elektroniki",
    capability: "strony-www",
    year: "2026",
    summary: "Strona firmowa serwisu elektroniki — [krótki opis projektu i wynik].",
    fallback: "gradient-orange",
    url: "https://www.rnserwiselektroniki.pl/",
  },
  {
    slug: "time2run",
    title: "Time2run",
    client: "Time2run",
    capability: "strony-www",
    year: "2026",
    summary: "Strona wydarzenia biegowego — [krótki opis projektu i wynik].",
    fallback: "gradient-red",
    url: "https://www.time2run.pl/",
  },
  {
    slug: "jacob-przyciasa-portfolio",
    title: "Jacob Przyciasa Portfolio",
    client: "Jacob Przyciasa",
    capability: "strony-www",
    year: "2026",
    summary: "Strona portfolio — [krótki opis projektu i wynik].",
    fallback: "gradient-wine",
    url: "https://jacobprzyciasa.com/",
  },
  {
    slug: "przyklad-social-media",
    title: "[Nazwa projektu]",
    client: "[Nazwa klienta]",
    capability: "social-media",
    year: "2026",
    summary: "[Krótki opis projektu i wynik, np. wzrost zasięgu]",
    fallback: "gradient-red",
  },
  {
    slug: "przyklad-social-media-2",
    title: "[Nazwa projektu]",
    client: "[Nazwa klienta]",
    capability: "social-media",
    year: "2026",
    summary: "[Krótki opis projektu i wynik]",
    fallback: "gradient-orange",
  },
  {
    slug: "przyklad-pozycjonowanie",
    title: "[Nazwa projektu]",
    client: "[Nazwa klienta]",
    capability: "pozycjonowanie",
    year: "2026",
    summary: "[Krótki opis projektu i wynik, np. wzrost ruchu organicznego]",
    fallback: "gradient-wine",
  },
  {
    slug: "przyklad-kampanie-ads",
    title: "[Nazwa projektu]",
    client: "[Nazwa klienta]",
    capability: "kampanie-ads",
    year: "2026",
    summary: "[Krótki opis projektu i wynik]",
    fallback: "gradient-red",
  },
  {
    slug: "przyklad-branding",
    title: "[Nazwa projektu]",
    client: "[Nazwa klienta]",
    capability: "branding",
    year: "2026",
    summary: "[Krótki opis projektu i wynik]",
    fallback: "gradient-orange",
  },
];
