import type { MediaFile, MediaManifest } from "./blob-media";
export type { MediaFile, MediaManifest } from "./blob-media";
export type ContentMedia = MediaFile & { alt?: string };

export const isVideo = (file: MediaFile) => file.contentType.startsWith("video/");

/** „Jan Walicki” → „jan-walicki” (nazwy plików zdjęć zespołu). */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Lokalne kopie grafik marki (public/brand) — używane, dopóki nie zostaną wgrane do Blob jako brand/<nazwa>. */
const BRAND_FALLBACK = {
  "gradient-red": "/brand/gradient-red.jpg",
  "gradient-orange": "/brand/gradient-orange.jpg",
  "gradient-wine": "/brand/gradient-wine.jpg",
  "hero-bg": "/brand/hero-bg.jpg",
  "cta-bg": "/brand/cta-bg.jpg",
  "paper-grain": "/brand/paper-grain.png",
} as const;

export type BrandImage = keyof typeof BRAND_FALLBACK;

export function mediaLibrary(files: MediaManifest) {
  const media = (slot: string) => files[slot]?.url ?? null;
  return {
    media,
    mediaFile: (slot: string) => files[slot] ?? null,
    brandImage: (name: BrandImage) => media(`brand/${name}`) ?? BRAND_FALLBACK[name],
    mediaList(folder: string) {
      const prefix = folder.endsWith("/") ? folder : `${folder}/`;
      return Object.values(files)
        .filter((file) => file.pathname.startsWith(prefix))
        .sort((a, b) => a.pathname.localeCompare(b.pathname, "pl", { numeric: true }));
    },
  };
}
