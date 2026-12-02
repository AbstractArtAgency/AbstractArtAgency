import type { ContentMedia } from "@/src/lib/media";
import EditorialMedia from "./EditorialMedia";

export default function EditorialGallery({ files, title }: { files: ContentMedia[]; title: string }) {
  if (files.length === 0) return null;

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {files.map((file, index) => {
        const wide = files.length % 2 === 1 && index === 0;
        return (
          <div
            key={`${file.pathname}-${index}`}
            className={`group/media video-frame relative bg-[#3A0A06] ${wide ? "aspect-16/9 sm:col-span-2" : "aspect-4/3"}`}
          >
            <EditorialMedia
              file={file}
              label={`${title} – materiał ${index + 1}`}
              sizes={wide ? "(min-width: 1152px) 1104px, 100vw" : "(min-width: 1152px) 552px, (min-width: 640px) 50vw, 100vw"}
            />
          </div>
        );
      })}
    </div>
  );
}
