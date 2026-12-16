import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { listMedia, type MediaManifest } from "./blob-media";
import fallbackManifest from "./media-manifest.json";
import { mediaLibrary } from "./media";
import staticMedia from "./media-static.json";

const manifestVersion = createHash("sha256").update(JSON.stringify(fallbackManifest)).digest("hex");
let pendingList: Promise<MediaManifest> | undefined;
let retryAfter = 0;

function refreshManifest(): Promise<MediaManifest> {
  if (Date.now() < retryAfter) return Promise.reject(new Error("Odczyt spisu Blob jest chwilowo wstrzymany."));

  pendingList ??= listMedia(process.env.BLOB_READ_WRITE_TOKEN, AbortSignal.timeout(5000))
    .catch((error: unknown) => {
      retryAfter = Date.now() + 60_000;
      throw error;
    })
    .finally(() => { pendingList = undefined; });

  return pendingList;
}

function readCachedManifest(token: string | undefined, storeId: string | undefined) {
  // Cache klienta Blob współdzielony między trasami i instancjami, z osobnym kluczem dla magazynu.
  const storeKey = createHash("sha256").update(JSON.stringify([token, storeId])).digest("hex");
  return unstable_cache(refreshManifest, ["blob-media", storeKey, manifestVersion], { revalidate: 10_800 })();
}

function withStaticMedia(manifest: MediaManifest): MediaManifest {
  const files = { ...manifest };
  for (const [slot, asset] of Object.entries(staticMedia)) {
    const file = files[slot];
    if (file?.url === asset.source && file.uploadedAt === asset.uploadedAt) {
      files[slot] = { ...file, url: asset.path };
    }
  }
  return files;
}

async function readLocalManifest(): Promise<MediaManifest> {
  try {
    return JSON.parse(await readFile(join(process.cwd(), "src/lib/media-manifest.json"), "utf8"));
  } catch {
    return fallbackManifest;
  }
}

export const getMediaManifest = cache(async (): Promise<MediaManifest> => {
  if (process.env.NODE_ENV === "development") return withStaticMedia(await readLocalManifest());

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const storeId = process.env.BLOB_STORE_ID;
  if (!token && !storeId) return withStaticMedia(fallbackManifest);

  await connection();
  try {
    return withStaticMedia(await readCachedManifest(token, storeId));
  } catch {
    return withStaticMedia(fallbackManifest);
  }
});

export async function getMedia() {
  return mediaLibrary(await getMediaManifest());
}
