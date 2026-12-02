import { cache } from "react";
import { queryContentful, resolveAsset, resolveGallery, type ContentfulMediaFields } from "./contentful.server";
import { getMedia } from "./media.server";
import { localRealisations, type Realisation, type RealisationSummary } from "./realisations";

type Fields = ContentfulMediaFields & Omit<RealisationSummary, "cover" | "fallback" | "year"> & { year: number };
type MediaLibrary = Awaited<ReturnType<typeof getMedia>>;

function summary(fields: Fields, cover: RealisationSummary["cover"], fallback: string): RealisationSummary {
  const url = fields.url && /^https?:\/\//i.test(fields.url) && URL.canParse(fields.url) ? fields.url : undefined;
  return {
    slug: fields.slug,
    title: fields.title,
    client: fields.client,
    capability: fields.capability,
    year: String(fields.year),
    summary: fields.summary,
    url,
    cover,
    fallback,
  };
}

function withLocalMedia(item: (typeof localRealisations)[number], library: MediaLibrary): RealisationSummary {
  return {
    ...item,
    cover: library.mediaFile(`realisations/${item.slug}/cover`),
    fallback: library.brandImage(item.fallback),
  };
}

export const getRealisations = cache(async (): Promise<RealisationSummary[]> => {
  const library = await getMedia();
  const realisations = await queryContentful<Fields, RealisationSummary>("realisation", {
    order: "-fields.year,-sys.createdAt,sys.id",
    select: ["slug", "title", "client", "capability", "year", "summary", "url", "cover"],
  }, (fields, assets) => summary(fields, resolveAsset(fields.cover, assets), library.brandImage("gradient-wine")));
  return realisations ?? localRealisations.map((item) => withLocalMedia(item, library));
});

export const getRealisationBySlug = cache(async (slug: string): Promise<Realisation | undefined> => {
  const library = await getMedia();
  const realisations = await queryContentful<Fields, Realisation>("realisation", { slug }, (fields, assets) => ({
    ...summary(fields, resolveAsset(fields.cover, assets), library.brandImage("gradient-wine")),
    gallery: resolveGallery(fields.gallery, assets),
  }));
  if (realisations) return realisations[0];
  const item = localRealisations.find((realisation) => realisation.slug === slug);
  return item && {
    ...withLocalMedia(item, library),
    gallery: library.mediaList(`realisations/${slug}/gallery`),
  };
});
