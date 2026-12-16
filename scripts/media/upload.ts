/**
 * Publikuje pliki w Vercel Blob pod adresami wersji odpowiadającymi slotom strony.
 *
 *   npm run media:upload            → wgrywa folder ./media
 *   npm run media:upload -- inny/folder
 *
 * Przykład: media/realisations/time2run/cover.jpg zasila slot realisations/time2run/cover.
 */
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { put } from "@vercel/blob";
import { contentTypeOf, hasContentVersion, listMedia, slotOf, versionedPathname } from "../../src/lib/blob-media.ts";
import { requireToken, syncManifest } from "./shared.ts";

const root = process.argv[2] ?? "media";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    // pomijane: pliki ukryte (.DS_Store) i notatki zaczynające się od „_” (np. _PLIKI.txt)
    if (name.startsWith(".") || name.startsWith("_")) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function convertMov(file: string) {
  const directory = mkdtempSync(join(tmpdir(), "media-mov-"));
  const output = join(directory, "video.mp4");
  try {
    execFileSync("ffmpeg", [
      "-nostdin", "-hide_banner", "-loglevel", "error",
      "-i", file,
      "-map", "0:V:0", "-map", "0:a:0?",
      "-vf", "scale=w='min(iw,1920)':h='min(ih,1920)':force_original_aspect_ratio=decrease:force_divisible_by=2",
      "-c:v", "libx264", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-movflags", "+faststart",
      output,
    ], { stdio: "inherit" });
    return readFileSync(output);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error("Do konwersji MOV zainstaluj FFmpeg i dodaj go do PATH.", { cause: error });
    }
    throw error;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

async function main() {
  const token = requireToken();
  const files = walk(root);
  if (files.length === 0) return console.log(`Folder ${root} jest pusty.`);

  const candidates = new Map<string, { file: string; pathname: string; contentType: string; modifiedAt: number }>();
  for (const file of files) {
    const pathname = relative(root, file).split(sep).join("/");
    const contentType = contentTypeOf(pathname);
    if (contentType === "application/octet-stream") continue;

    const slot = slotOf(pathname);
    const modifiedAt = statSync(file).mtimeMs;
    const previous = candidates.get(slot);
    if (previous && (previous.modifiedAt > modifiedAt ||
      (previous.modifiedAt === modifiedAt && previous.pathname > pathname))) continue;
    candidates.set(slot, { file, pathname, contentType, modifiedAt });
  }

  console.log(`Sprawdzam ${candidates.size} plików w Vercel Blob…`);
  const current = await listMedia(token);
  let uploaded = 0;
  let unchanged = 0;
  let failed = 0;
  for (const [slot, { file, pathname, contentType }] of candidates) {
    try {
      const needsConversion = contentType === "video/quicktime";
      if (needsConversion) console.log(`Konwertuję ${pathname} do MP4…`);
      const data = needsConversion ? convertMov(file) : readFileSync(file);
      const uploadPathname = needsConversion ? `${slot}.mp4` : pathname;
      const hash = createHash("sha256").update(data).digest("hex");
      if (hasContentVersion(current[slot], uploadPathname, hash)) {
        unchanged++;
        continue;
      }

      console.log(`Wgrywam ${uploadPathname} (${(data.length / 1024 / 1024).toFixed(1)} MB)…`);
      await put(versionedPathname(uploadPathname, hash, randomUUID()), data, {
        access: "public",
        token,
        addRandomSuffix: false,
        contentType: contentTypeOf(uploadPathname),
        multipart: data.length > 100 * 1024 * 1024,
        cacheControlMaxAge: 60 * 60 * 24 * 30,
      });
      uploaded++;
      console.log(`✓ ${uploadPathname}`);
    } catch (error) {
      failed++;
      console.error(`Nie udało się wgrać ${pathname}.`, error);
    }
  }

  await syncManifest(token);
  console.log(`Wgrane: ${uploaded}. Bez zmian: ${unchanged}. Błędy: ${failed}.`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
