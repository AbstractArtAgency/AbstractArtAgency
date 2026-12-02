"use client";

import { createContext, useContext, type ReactNode } from "react";
import { mediaLibrary, type MediaManifest } from "@/src/lib/media";

const MediaContext = createContext<MediaManifest>({});

export function MediaProvider({ files, children }: { files: MediaManifest; children: ReactNode }) {
  return <MediaContext.Provider value={files}>{children}</MediaContext.Provider>;
}

export function useMedia() {
  return mediaLibrary(useContext(MediaContext));
}
