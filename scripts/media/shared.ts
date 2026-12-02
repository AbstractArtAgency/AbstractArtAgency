import { randomUUID } from "node:crypto";
import { renameSync, rmSync, writeFileSync } from "node:fs";
import { listMedia } from "../../src/lib/blob-media.ts";

const MANIFEST_PATH = new URL("../../src/lib/media-manifest.json", import.meta.url);

export function requireToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.error("Brak BLOB_READ_WRITE_TOKEN — dodaj go do .env.local (patrz docs/MEDIA.md).");
    process.exit(1);
  }
  return token;
}

/** Zapisuje lokalną kopię spisu na wypadek niedostępności Vercel Blob. */
export async function syncManifest(token: string) {
  const manifest = await listMedia(token);
  const temporaryPath = new URL(`./.media-manifest-${randomUUID()}.tmp`, MANIFEST_PATH);
  try {
    writeFileSync(temporaryPath, `${JSON.stringify(manifest, null, 2)}\n`);
    renameSync(temporaryPath, MANIFEST_PATH);
  } finally {
    rmSync(temporaryPath, { force: true });
  }
  console.log(`✓ media-manifest.json: ${Object.keys(manifest).length} plików`);
}
