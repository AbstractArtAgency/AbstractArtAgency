import type { Metadata } from "next";
import RealisationsContent from "@/src/components/landing/RealisationsContent";
import { getRealisations } from "@/src/lib/realisations.server";
import { MediaProvider } from "@/src/components/landing/MediaProvider";
import { getMediaManifest } from "@/src/lib/media.server";

export const metadata: Metadata = {
  title: "Realizacje - AbstractArt",
  description: "Zobacz projekty, które wykonaliśmy dla naszych klientów, lub projekty koncepcyjne, które są dowodem naszej kreatywności.",
};

export default async function RealisationsPage() {
  const [realisations, files] = await Promise.all([getRealisations(), getMediaManifest()]);
  return (
    <MediaProvider files={files}>
      <RealisationsContent realisations={realisations} />
    </MediaProvider>
  );
}
