"use client";

import { motion, type MotionValue } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

type Props = {
  src: string;
  label: string;
  poster?: string;
  autoPlay?: boolean;
  controls?: boolean;
  eager?: boolean;
  offsetY?: MotionValue<string>;
};

export default function MediaVideo({
  src, label, poster, autoPlay = false, controls = false, eager = false, offsetY,
}: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const audioId = useId();
  const [nearViewport, setNearViewport] = useState(eager);
  const [audioOpen, setAudioOpen] = useState(false);
  const [sound, setSound] = useState({ muted: true, volume: 1 });
  const [volumeUsesDeviceControls, setVolumeUsesDeviceControls] = useState(false);
  const silent = sound.muted || sound.volume === 0;
  const volumePercent = silent ? 0 : Math.round(sound.volume * 100);
  const Speaker = silent ? VolumeX : Volume2;

  useEffect(() => {
    const video = player.current;
    if (eager || !video) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "300px 0px" });

    observer.observe(video);
    return () => observer.disconnect();
  }, [eager]);

  useEffect(() => {
    const group = trigger.current?.parentElement;
    if (!audioOpen || !group) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !group?.contains(event.target)) setAudioOpen(false);
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [audioOpen]);

  const attachPlayer = useCallback((video: HTMLVideoElement | null) => {
    player.current = video;
    if (!video) return;

    const previous = video.volume;
    const test = previous === 0.5 ? 0.75 : 0.5;
    video.volume = test;
    setVolumeUsesDeviceControls(video.volume !== test);
    video.volume = previous;
  }, []);

  function setVolume(volume: number) {
    const video = player.current;
    if (!video) return;

    if (volume > 0 && !volumeUsesDeviceControls) video.volume = volume;
    video.muted = volume === 0;
    setSound({ muted: video.muted, volume: video.volume });
    if (autoPlay && !video.muted && video.paused) {
      void video.play().catch(() => {});
    }
  }

  return (
    <>
      <motion.video
        ref={attachPlayer}
        src={!autoPlay || nearViewport ? src : undefined}
        poster={nearViewport ? poster : undefined}
        aria-label={controls ? label : undefined}
        aria-hidden={controls ? undefined : true}
        autoPlay={autoPlay}
        loop={autoPlay}
        muted={sound.muted}
        controls={controls}
        playsInline
        preload={nearViewport ? "metadata" : "none"}
        style={offsetY ? { y: offsetY } : undefined}
        className={`video-surface absolute inset-0 h-full w-full object-cover${offsetY ? " pointer-events-none -z-1 will-change-transform" : ""}`}
        onVolumeChange={({ currentTarget: video }) => {
          setSound({ muted: video.muted, volume: video.volume });
        }}
      />
      <button
        ref={trigger}
        type="button"
        aria-expanded={audioOpen}
        aria-controls={audioId}
        aria-label={`${audioOpen ? "Ukryj" : "Pokaż"} sterowanie dźwiękiem – ${label}`}
        onClick={() => setAudioOpen((open) => !open)}
        className={`absolute inset-x-0 top-0 z-1 hidden touch-manipulation rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-bone video-touch:block
          ${controls ? "bottom-12" : "bottom-0"} ${controls && audioOpen ? "pointer-events-none" : ""}`}
      />
      <span
        id={audioId}
        data-video-audio=""
        data-open={audioOpen ? "" : undefined}
        className={`pointer-events-none absolute left-1/2 z-10 flex min-h-11 -translate-x-1/2 items-center gap-1 rounded-full bg-coal/75 pr-1 text-bone opacity-0 shadow-lg shadow-black/50 motion-safe:transition-opacity
          video-touch:invisible video-audio-visible:visible video-audio-visible:pointer-events-auto video-audio-visible:opacity-100
          ${controls ? "bottom-12" : "bottom-3"}`}
      >
        <button
          type="button"
          aria-label={`${silent ? "Włącz dźwięk" : "Wycisz"} – ${label}`}
          onClick={() => setVolume(silent ? sound.volume || 1 : 0)}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-bone"
        >
          <Speaker aria-hidden="true" size={20} className="drop-shadow-sm" />
        </button>
        <input
          type="range"
          min="0"
          max="100"
          value={volumePercent}
          disabled={volumeUsesDeviceControls}
          aria-label={`Głośność – ${label}`}
          aria-valuetext={`${volumePercent}%`}
          title={volumeUsesDeviceControls ? "Użyj przycisków głośności urządzenia" : undefined}
          onChange={(event) => setVolume(event.currentTarget.valueAsNumber / 100)}
          className="mr-3 h-11 w-20 cursor-pointer accent-bone scheme-dark focus-visible:outline-2 focus-visible:outline-bone disabled:cursor-default disabled:opacity-50"
        />
      </span>
    </>
  );
}
