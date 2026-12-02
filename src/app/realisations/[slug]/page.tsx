import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RealisationDetail from "@/src/components/landing/RealisationDetail";
import { markdownDescription } from "@/src/lib/markdown";
import { getRealisationBySlug } from "@/src/lib/realisations.server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const realisation = await getRealisationBySlug(slug);
  if (!realisation) return {};
  return {
    title: `${realisation.title} - Realizacje AbstractArt`,
    description: markdownDescription(realisation.summary) ?? realisation.title,
  };
}

export default async function RealisationPage({ params }: Props) {
  const { slug } = await params;
  const realisation = await getRealisationBySlug(slug);
  if (!realisation) notFound();
  return <RealisationDetail realisation={realisation} />;
}
