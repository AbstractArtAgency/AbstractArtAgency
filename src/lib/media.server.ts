import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { connection } from "next/server";
import { listMedia, type MediaManifest } from "./blob-media";
import fallbackManifest from "./media-manifest.json";
import { mediaLibrary } from "./media";

async function readLocalManifest(): Promise<MediaManifest> {
  try {
    return JSON.parse(await readFile(join(process.cwd(), "src/lib/media-manifest.json"), "utf8"));
  } catch {
    return fallbackManifest;
  }
}

export const getMediaManifest = cache(async (): Promise<MediaManifest> => {
  await connection();
  if (process.env.NODE_ENV === "development") return readLocalManifest();

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token && !process.env.BLOB_STORE_ID) return readLocalManifest();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    return await listMedia(token, controller.signal);
  } catch {
    console.warn("Vercel Blob jest niedostępny. Używam zapisanego spisu mediów.");
    return readLocalManifest();
  } finally {
    clearTimeout(timeout);
  }
});

export async function getMedia() {
  return mediaLibrary(await getMediaManifest());
}
