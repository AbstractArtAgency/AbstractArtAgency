import { list } from "@vercel/blob";

export type MediaFile = { pathname: string; url: string; contentType: string; uploadedAt?: string };
export type MediaManifest = Record<string, MediaFile>;

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export const contentTypeOf = (pathname: string) =>
  TYPES[pathname.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";

export const slotOf = (pathname: string) => pathname.replace(/\.[a-z0-9]+$/i, "");

const versionPattern = /\.__media-([a-f0-9]{64})-[a-f0-9-]{36}(?=\.[a-z0-9]+$)/i;

export function versionedPathname(pathname: string, hash: string, id: string) {
  const slot = slotOf(pathname);
  return `${slot}.__media-${hash}-${id}${pathname.slice(slot.length)}`;
}

export function hasContentVersion(file: MediaFile | undefined, pathname: string, hash: string) {
  return file?.pathname === pathname && versionPattern.exec(new URL(file.url).pathname)?.[1] === hash;
}

export async function listMedia(token?: string, abortSignal?: AbortSignal): Promise<MediaManifest> {
  const files = new Map<string, { file: MediaFile; uploadedAt: number; versioned: boolean }>();
  let cursor: string | undefined;

  do {
    const page = await list({ token, cursor, limit: 1000, abortSignal });
    for (const blob of page.blobs) {
      const pathname = blob.pathname.replace(versionPattern, "");
      const contentType = contentTypeOf(pathname);
      if (contentType === "application/octet-stream") continue;

      const slot = slotOf(pathname);
      const uploadedAt = blob.uploadedAt.getTime();
      const versioned = pathname !== blob.pathname;
      const previous = files.get(slot);
      if (previous) {
        if (uploadedAt < previous.uploadedAt) continue;
        if (uploadedAt === previous.uploadedAt && previous.versioned && !versioned) continue;
      }

      files.set(slot, {
        file: { pathname, url: blob.url, contentType, uploadedAt: blob.uploadedAt.toISOString() },
        uploadedAt,
        versioned,
      });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return Object.fromEntries(
    [...files].sort(([a], [b]) => a.localeCompare(b)).map(([slot, { file }]) => [slot, file]),
  );
}
