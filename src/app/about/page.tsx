import type { Metadata } from "next";
import AboutContent from "@/src/components/landing/AboutContent";
import { MediaProvider } from "@/src/components/landing/MediaProvider";
import { getMediaManifest } from "@/src/lib/media.server";

export const metadata: Metadata = {
  title: "O nas - AbstractArt",
  description: "Poznaj nasz zespół. Multidyscyplinarni kreatywni profesjonaliści..",
};

export default async function AboutPage() {
  return (
    <MediaProvider files={await getMediaManifest()}>
      <AboutContent />
    </MediaProvider>
  );
}
