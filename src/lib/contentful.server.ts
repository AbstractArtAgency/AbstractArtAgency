import "server-only";
import type { ContentMedia } from "./media";

type AssetLink = { sys: { id: string } };
type Asset = AssetLink & {
  fields: {
    title?: string;
    description?: string;
    file?: { url: string; contentType: string };
  };
};
type Collection<T> = {
  total: number;
  items: { fields: T }[];
  includes?: { Asset?: Asset[] };
};

const assetHosts = new Set([
  "images.ctfassets.net", "images.eu.ctfassets.net",
  "assets.ctfassets.net", "assets.eu.ctfassets.net",
  "videos.ctfassets.net", "videos.eu.ctfassets.net",
  "downloads.ctfassets.net", "downloads.eu.ctfassets.net",
]);

export function resolveAsset(link: AssetLink | undefined, assets: ReadonlyMap<string, Asset>): ContentMedia | null {
  const asset = link && assets.get(link.sys.id);
  const file = asset?.fields.file;
  if (!asset || !file || !/^(image|video)\//.test(file.contentType)) return null;

  if (!URL.canParse(file.url, "https://assets.ctfassets.net")) return null;
  const url = new URL(file.url, "https://assets.ctfassets.net");
  if (url.protocol !== "https:" || !assetHosts.has(url.hostname)) return null;

  return {
    pathname: asset.sys.id,
    url: url.href,
    contentType: file.contentType,
    alt: asset.fields.description?.trim() || asset.fields.title?.trim(),
  };
}

export function resolveGallery(links: AssetLink[] | undefined, assets: ReadonlyMap<string, Asset>) {
  return (links ?? [])
    .map((link) => resolveAsset(link, assets))
    .filter((file) => file !== null);
}

export type ContentfulMediaFields = { cover?: AssetLink; gallery?: AssetLink[] };

export async function queryContentful<Fields, Result>(
  type: "blogPost" | "realisation",
  options: { slug?: string; order?: string; select?: string[] },
  map: (fields: Fields, assets: ReadonlyMap<string, Asset>) => Result,
): Promise<Result[] | null> {
  const space = process.env.CONTENTFUL_SPACE_ID?.trim();
  const token = process.env.CONTENTFUL_DELIVERY_TOKEN?.trim();
  if (!space && !token) return null;
  if (!space || !token) {
    throw new Error("Ustaw CONTENTFUL_SPACE_ID oraz CONTENTFUL_DELIVERY_TOKEN.");
  }

  const environment = process.env.CONTENTFUL_ENVIRONMENT?.trim() || "master";
  const locale = process.env.CONTENTFUL_LOCALE?.trim();
  const host = process.env.CONTENTFUL_REGION === "eu" ? "cdn.eu.contentful.com" : "cdn.contentful.com";
  const url = new URL(`https://${host}/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(environment)}/entries`);
  const limit = options.slug === undefined ? 100 : 1;
  url.searchParams.set("content_type", type);
  url.searchParams.set("include", "1");
  url.searchParams.set("limit", String(limit));
  if (locale) url.searchParams.set("locale", locale);
  if (options.order) url.searchParams.set("order", options.order);
  if (options.slug !== undefined) url.searchParams.set("fields.slug", options.slug);
  if (options.select) {
    url.searchParams.set("select", ["sys.id", ...options.select.map((field) => `fields.${field}`)].join(","));
  }

  const results: Result[] = [];
  let skip = 0;
  for (;;) {
    url.searchParams.set("skip", String(skip));
    const response = await fetch(url.href, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`Contentful CDA (${type}, ${environment}): HTTP ${response.status}.`);

    const page: Collection<Fields> = await response.json();
    const assets = new Map((page.includes?.Asset ?? []).map((asset) => [asset.sys.id, asset]));
    results.push(...page.items.map(({ fields }) => map(fields, assets)));
    skip += page.items.length;
    if (options.slug !== undefined || skip >= page.total || page.items.length === 0) return results;
  }
}
