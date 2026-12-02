"use client";

import Script from "next/script";
import { useRef, type ReactNode } from "react";

type EmbedlyWindow = Window & { embedly?: (action: "card", element: HTMLAnchorElement) => void };

export default function ContentfulEmbed({ className, children }: { className: string; children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);

  return (
    <div ref={content} className={className}>
      {children}
      <Script
        src="https://cdn.embedly.com/widgets/platform.js"
        strategy="afterInteractive"
        onReady={() => {
          const embedly = (window as EmbedlyWindow).embedly;
          content.current?.querySelectorAll<HTMLAnchorElement>("a[data-contentful-embed]").forEach((link) => {
            embedly?.("card", link);
          });
        }}
      />
    </div>
  );
}
