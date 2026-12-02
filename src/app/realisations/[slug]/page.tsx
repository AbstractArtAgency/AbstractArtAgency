import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RealisationDetail from "@/src/components/landing/RealisationDetail";
import { getRealisationBySlug, getRealisationSlugs } from "@/src/lib/realisations";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return getRealisationSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const realisation = await getRealisationBySlug(slug);
  if (!realisation) return {};
  return {
    title: `${realisation.title} - Realizacje AbstractArt`,
    description: realisation.summary,
  };
}

export default async function RealisationPage({ params }: Props) {
  const { slug } = await params;
  const realisation = await getRealisationBySlug(slug);
  if (!realisation) notFound();
  return <RealisationDetail realisation={realisation} />;
}
