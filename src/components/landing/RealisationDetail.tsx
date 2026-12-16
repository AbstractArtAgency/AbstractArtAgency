import Contact from "@/src/components/landing/Contact";
import Footer from "@/src/components/landing/Footer";
import Navbar from "@/src/components/landing/Navbar";
import Button from "@/src/components/ui/Button";
import TextLink from "@/src/components/ui/TextLink";
import { getCapabilityBySlug } from "@/src/lib/capabilities";
import type { Realisation } from "@/src/lib/realisations";
import { ArrowUpRight } from "./Brand";
import EditorialGallery from "./EditorialGallery";
import EditorialMedia from "./EditorialMedia";
import RealisationDescription from "./RealisationDescription";

export default function RealisationDetail({ realisation }: { realisation: Realisation }) {
  const capability = getCapabilityBySlug(realisation.capability);
  const meta = [
    { label: "Klient", value: realisation.client },
    { label: "Zakres", value: capability?.title ?? realisation.capability },
    { label: "Rok", value: realisation.year },
  ];

  return (
    <main className="theme-light min-h-screen bg-cream text-ink">
      <Navbar />

      <section className="bg-glow-top bg-size-[auto,256px_256px] relative bg-cream pt-[calc(var(--header-height,96px)+3rem)] pb-16 md:pb-24">
        <div className="mx-auto w-full max-w-6xl px-6 wrap-anywhere">
          <TextLink
            href="/realisations"
            hoverClassName="text-ember"
            className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.12em] text-stone"
          >
            ← Wszystkie realizacje
          </TextLink>

          <h1 className="m-0 mt-8 max-w-4xl font-display text-4xl font-extrabold font-stretch-110% uppercase leading-[0.92] tracking-display text-ink sm:text-6xl md:text-7xl">
            {realisation.title}
          </h1>
          <div className="group/media video-frame relative mt-6 aspect-16/9 bg-[#3A0A06] shadow-[0_30px_60px_rgba(14,9,7,0.25)] md:mt-8">
            <EditorialMedia
              file={realisation.cover}
              fallback={realisation.fallback}
              label={realisation.title}
              preload
              sizes="(min-width: 1152px) 1104px, 100vw"
            />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-20 mix-blend-overlay" />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-stone">
            <span className="rounded-full border border-ink/30 px-3 py-1 text-ink">{capability?.navLabel}</span>
            <span>{realisation.year}</span>
          </div>
          <RealisationDescription markdown={realisation.summary} />

          <EditorialGallery files={realisation.gallery} title={realisation.title} />

          <dl className="m-0 mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-x-8 gap-y-6">
            {meta.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-2 border-t border-ink/30 pt-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone">{label}</dt>
                <dd className="m-0 text-[17px] font-semibold leading-[1.4] text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 flex flex-wrap items-start gap-4">
            {realisation.url && (
              <Button href={realisation.url} target="_blank" rel="noopener noreferrer" variant="ink">
                Zobacz na żywo
                <ArrowUpRight />
              </Button>
            )}
            <Button href="/start-project" variant="outline">
              Chcę podobny projekt
            </Button>
          </div>
        </div>
      </section>

      <Contact compact />
      <Footer />
    </main>
  );
}
