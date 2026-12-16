import Image from "next/image";
import MediaVideo from "@/src/components/ui/MediaVideo";
import { isVideo, type ContentMedia } from "@/src/lib/media";

type Props = {
  file: ContentMedia | null;
  fallback?: string;
  label: string;
  sizes: string;
  preload?: boolean;
  playback?: "controls" | "loop" | "background";
  className?: string;
};

export default function EditorialMedia({
  file, fallback, label, sizes, preload, playback = "controls", className = "object-cover",
}: Props) {
  if (file && isVideo(file)) {
    if (playback === "background") {
      return <video aria-hidden="true" src={file.url} poster={fallback} autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover" />;
    }

    return (
      <MediaVideo
        key={file.url}
        src={file.url}
        label={label}
        poster={playback === "loop" ? fallback : undefined}
        autoPlay={playback === "loop"}
        controls={playback === "controls"}
        eager={preload}
      />
    );
  }

  const src = file?.url ?? fallback;
  return src ? (
    <Image
      src={src}
      alt={file && playback !== "background" ? file.alt ?? label : ""}
      fill
      sizes={sizes}
      preload={preload}
      className={className}
    />
  ) : null;
}
