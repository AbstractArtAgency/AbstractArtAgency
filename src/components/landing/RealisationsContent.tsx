"use client";

import { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { useMedia } from "./MediaProvider";
import { AnimatePresence, motion } from "framer-motion";
import Contact from "@/src/components/landing/Contact";
import Footer from "@/src/components/landing/Footer";
import Navbar from "@/src/components/landing/Navbar";
import { capabilities } from "@/src/lib/capabilities";
import { featuredWork, getFeaturedWork } from "@/src/lib/featured-work";
import { isVideo, type MediaFile } from "@/src/lib/media";
import type { RealisationSummary } from "@/src/lib/realisations";
import RealisationIndex, { REALISATION_INDEX_ID } from "./RealisationIndex";
import TextLink from "@/src/components/ui/TextLink";
import Button from "@/src/components/ui/Button";
import MediaVideo from "@/src/components/ui/MediaVideo";
import { ArrowUpRight as BrandArrow, LogoMark } from "./Brand";

const ease = [0.16, 1, 0.3, 1] as const;

function WorkCardMedia({
  file, image, fallback, alt, videoLabel, sizes, preload,
}: {
  file: MediaFile | null;
  image: string | StaticImageData | null;
  fallback: string;
  alt: string;
  videoLabel: string;
  sizes: string;
  preload?: boolean;
}) {
  if (file && isVideo(file)) {
    return <MediaVideo key={file.url} src={file.url} label={videoLabel} poster={fallback} autoPlay eager={preload} />;
  }

  return (
    <Image
      src={file?.url ?? image ?? fallback}
      alt={file || image ? alt : ""}
      fill
      sizes={sizes}
      preload={preload}
      className="object-cover"
    />
  );
}

/** Przykładowa realizacja dla usługi pokazywana obok listy (dane: src/lib/featured-work.ts). */
function FeaturedWorkCard({ slug }: { slug: string }) {
  const work = getFeaturedWork(slug, useMedia());
  if (!work) return null;
  const portrait = work.orientation === "portrait";

  return (
    <div
      className={`group/media video-frame relative isolate min-w-0 max-w-full bg-[#3A0A06] text-bone shadow-[0_30px_60px_rgba(14,9,7,0.35)] has-[video]:pointer-events-auto ${
        portrait ? "aspect-4/5 w-52 lg:w-64" : "aspect-16/10 w-72 lg:w-96"
      }`}
    >
      <WorkCardMedia
        file={work.file}
        image={work.image}
        fallback={work.fallback}
        alt={`${work.client} — ${work.summary}`}
        videoLabel={work.client}
        sizes={portrait ? "(min-width: 1024px) 256px, 208px" : "(min-width: 1024px) 384px, 288px"}
      />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-20 mix-blend-overlay" />
      <div className="pointer-events-none relative flex h-full flex-col justify-between p-4 text-shadow-md text-shadow-coal/45 motion-safe:transition-[padding-bottom] lg:p-5 video-audio-visible:pb-16">
        <div className="flex justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span>{work.category}</span>
          <span>{work.year}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-xl font-extrabold font-stretch-110% uppercase leading-[0.95] tracking-[-0.02em] lg:text-2xl">
            {work.client}
          </h3>
          <p className="m-0 text-[12px] leading-snug text-bone/90 lg:text-[13px]">{work.summary}</p>
        </div>
      </div>
    </div>
  );
}

function HeroIntro() {
  return (
    <>
      <p className="m-0 max-w-[300px] text-sm leading-relaxed text-ink-soft">
        Nasze <span className="bg-ember px-1 text-bone [box-decoration-break:clone]">najlepsze</span> realizacje,
        które pomogły w osiągnieciu sukcesu w sieci.
      </p>
      <Button href="/start-project" variant="primary" size="sm">
        Rozpocznij projekt
        <BrandArrow />
      </Button>
    </>
  );
}

function HeroStack() {
  const library = useMedia();
  const cards = [
    { slug: "strony-www", rotate: -7, x: "-9%", y: "4%", delay: 0.2 },
    { slug: "branding", rotate: 6, x: "8%", y: "1%", delay: 0.3 },
    { slug: "social-media", rotate: -2, x: "0%", y: "0%", delay: 0.4 },
  ];

  return (
    <div className="relative mx-auto aspect-4/3 w-[min(72vw,360px,calc(100%_-_3.5rem))] md:w-[min(36vw,460px,calc((100svh-var(--header-height,96px)-22rem)*4/3))] md:min-w-64">
      {cards.map((card, index) => {
        const work = getFeaturedWork(card.slug, library);
        if (!work) return null;
        const heroFile = library.mediaFile(`realisations-page/hero-${card.slug}`);
        return (
          <motion.div
            key={card.slug}
            initial={{ opacity: 0, y: 40, rotate: 0, x: "0%" }}
            animate={{ opacity: 1, y: card.y, rotate: card.rotate, x: card.x }}
            transition={{ delay: card.delay, duration: 0.9, ease }}
            className="group/media video-frame absolute inset-0 border-4 border-paper bg-[#3A0A06] shadow-[0_30px_60px_rgba(14,9,7,0.35)] [--video-surface-radius:14px] focus-within:z-10 has-[video]:hover:z-10 has-[[data-video-audio][data-open]]:z-10"
          >
            <WorkCardMedia
              file={heroFile ?? work.file}
              image={work.image}
              fallback={work.fallback}
              alt={heroFile ? "" : `${work.client} — ${work.summary}`}
              videoLabel={work.category}
              sizes="(min-width: 768px) 460px, 72vw"
              preload={index === cards.length - 1}
            />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-20 mix-blend-overlay" />
            <div className="absolute inset-x-0 top-0 flex justify-between p-4 font-mono text-[10px] uppercase tracking-[0.12em] text-bone text-shadow-md text-shadow-coal/45">
              <span>{work.category}</span>
              <span>{work.year}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function RealisationsContent({ realisations }: { realisations: RealisationSummary[] }) {
  const { brandImage, media, mediaFile } = useMedia();
  const [activeSlug, setActiveSlug] = useState(capabilities[0]?.slug ?? "");
  const previewRef = useRef<HTMLDivElement>(null);
  // usługa wybrana kliknięciem w liście (01) — filtruje realizacje w sekcji (02)
  const [selectedCapability, setSelectedCapability] = useState<string | null>(null);

  function selectCapability(slug: string) {
    setActiveSlug(slug);
    setSelectedCapability((current) => current === slug ? null : slug);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    document.getElementById(REALISATION_INDEX_ID)?.scrollIntoView({ behavior });
  }

  return (
    <main className="theme-light min-h-screen bg-cream text-ink">
      <Navbar />

      {/* hero na całą wysokość okna: nagłówek u góry, wachlarz kart pośrodku, wielkie słowo przy dolnej krawędzi */}
      <section className="bg-glow-top bg-size-[auto,256px_256px] bg-fixed relative flex min-h-svh flex-col overflow-hidden bg-cream pt-[calc(var(--header-height,96px)+2rem)] pb-10">
        <div className="bg-grid bg-size-[44px_44px] bg-fixed pointer-events-none absolute inset-0 opacity-20" />

        <div className="@container pt-20 relative mx-auto flex w-full max-w-7xl grow flex-col px-gutter">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="m-0 shrink-0 text-center font-display text-2xl font-extrabold font-stretch-110% uppercase leading-[0.95] tracking-display text-ink sm:text-4xl lg:text-5xl"
          >
            Nie robimy projektów
            <br />
            <span className="font-accent font-normal italic tracking-accent text-ember normal-case text-3xl sm:text-5xl lg:text-6lg">do szuflady.</span> Oto nasze najlepsze!
          </motion.p>

          {/* środek: tekst | karty | dowód — wypełnia całą wolną wysokość */}
          <div className="relative z-10 flex grow items-center py-8 md:py-6">
            <div className="grid w-full items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6, ease }}
                className="hidden flex-col items-start gap-5 md:flex"
              >
                <HeroIntro />
              </motion.div>

              <HeroStack />

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.6, ease }}
                className="hidden flex-col items-end gap-3 text-right md:flex"
              >
                <div className="grid aspect-16/10 w-36 place-items-center rounded-xl bg-paper shadow-lg lg:w-44">
                  <LogoMark variant="ink" height={60} alt="AbstractArt" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[brandImage("gradient-red"), brandImage("gradient-wine"), brandImage("gradient-orange")].map((fallback, index) => media(`realisations-page/avatar-${index + 1}`) ?? fallback).map((src) => (
                      <span key={src} className="relative h-7 w-7 overflow-hidden rounded-full border-2 border-cream">
                        <Image src={src} alt="" fill sizes="28px" className="object-cover" />
                      </span>
                    ))}
                  </div>
                  <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] text-cream">10+</span>
                </div>
                <p className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-stone">Marek, które nam zaufały</p>
              </motion.div>
            </div>
          </div>

          {/* mobile: tekst i przycisk nad wielkim słowem */}
          <div className="relative z-10 flex flex-col items-center gap-5 pb-6 text-center md:hidden">
            <HeroIntro />
          </div>

          {/* wielkie słowo — rozmiar względem szerokości kontenera (cqw), więc zawsze mieści się w marginesach */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.9, ease }}
            className="pointer-events-none relative z-0 m-0 -mt-[4cqw] shrink-0 select-none whitespace-nowrap text-center font-display text-[13.5cqw] font-extrabold font-stretch-112% uppercase leading-[0.78] tracking-[-0.04em] text-ink"
          >
            Realizacje
          </motion.h1>
        </div>
      </section>

      <section className="relative border-t border-line bg-cream bg-paper-grain bg-size-[256px_256px] bg-fixed py-20 md:py-28">
        <div className="mx-auto w-full max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-end md:justify-between"
          >
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              Pomagamy markom rosnąć dzięki treściom i ukierunkowanej strategii dopasowanej do indywidualnych potrzeb.
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft md:text-right">
              Zobacz nasze projekty, które mieliśmy okazję wykonać w ramach naszej agencji.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-10 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-center md:gap-6"
          >
            <ul className="@container font-display font-bold uppercase leading-[1.15] text-ink">
              {capabilities.map((capability) => {
                const file = mediaFile(`featured/${capability.slug}`);
                const hasVideo = file && isVideo(file);
                const selected = selectedCapability === capability.slug;
                return (
                  <li key={capability.slug} className="text-[min(9.5cqw,3rem)] wrap-anywhere md:text-[min(9.5cqw,3.75rem)]">
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-controls={REALISATION_INDEX_ID}
                      onClick={() => selectCapability(capability.slug)}
                      className={`inline-block cursor-pointer touch-manipulation text-left uppercase transition-colors md:hidden ${selected ? "text-ember" : ""}`}
                    >
                      {capability.navLabel}
                    </button>
                    <TextLink
                      href={`#${REALISATION_INDEX_ID}`}
                      hoverClassName="text-ember"
                      className={`hidden transition-colors duration-300 md:inline-block ${selected ? "text-ember" : ""}`}
                      aria-current={selected ? "true" : undefined}
                      aria-keyshortcuts={hasVideo ? "ArrowRight" : undefined}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setActiveSlug(capability.slug);
                      }}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(":focus-visible")) setActiveSlug(capability.slug);
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowRight" || !hasVideo) return;
                        const speaker = previewRef.current?.querySelector<HTMLButtonElement>(
                          `[data-preview="${capability.slug}"] [data-video-audio] button`,
                        );
                        if (!speaker) return;
                        event.preventDefault();
                        speaker.focus();
                      }}
                      onClick={(event) => {
                        event.preventDefault();
                        selectCapability(capability.slug);
                      }}
                    >
                      {capability.navLabel}
                    </TextLink>
                  </li>
                );
              })}
            </ul>

            {/* przykładowa realizacja z zakresu, na który najechano — karty się przenikają, bez czekania na wyjście poprzedniej */}
            <div ref={previewRef} className="pointer-events-none relative mt-6 h-72 md:mt-0 md:h-80 lg:h-96">
              <AnimatePresence initial={false}>
                <motion.div
                  key={activeSlug}
                  data-preview={activeSlug}
                  className="absolute inset-0 flex items-center justify-center px-4 md:justify-end"
                  initial={{ opacity: 0, y: -10, scale: 0.97, rotate: (featuredWork[activeSlug]?.rotate ?? 0) - 2 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: featuredWork[activeSlug]?.rotate ?? 0 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.15, ease } }}
                  transition={{ duration: 0.25, ease }}
                >
                  <FeaturedWorkCard slug={activeSlug} />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      <RealisationIndex
        realisations={realisations}
        selected={selectedCapability}
      />


      <Contact compact />
      <Footer />
    </main>
  );
}
