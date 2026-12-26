"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import {
  extractYouTubeId,
  getYouTubeNoCookieEmbedUrl,
  getYouTubeThumbnailUrl,
} from "@/lib/youtube";

interface YouTubeFacadeProps {
  url: string;
  title: string;
  aspectRatio?: "16:9" | "9:16";
  duration?: string;
  autoPlay?: boolean;
}

export function YouTubeFacade({
  url,
  title,
  aspectRatio = "16:9",
  duration,
  autoPlay = false,
}: YouTubeFacadeProps) {
  const [loaded, setLoaded] = useState(autoPlay);
  const videoId = extractYouTubeId(url);
  const isVertical = aspectRatio === "9:16";
  const aspectClass = isVertical
    ? "aspect-[9/16] max-w-[320px] mx-auto w-full"
    : "aspect-video w-full";

  if (!videoId) {
    return (
      <div
        className={`${aspectClass} relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-bg p-5`}
      >
        {/* Top frame meta */}
        <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
          <span>{aspectRatio}</span>
          <span>{duration || "01:15"}</span>
        </div>

        {/* Center quiet play mark */}
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-surface text-fg">
            <Play className="h-4 w-4 ml-0.5" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="font-display text-sm font-medium text-fg">
            {title.includes("/admin") ? "Selected reel preview" : title}
          </p>
        </div>

        {/* Minimalist NLE timeline strip */}
        <div className="space-y-2" aria-hidden="true">
          <div className="relative h-1.5 w-full overflow-hidden rounded-sm bg-surface-2">
            <div className="h-full w-2/5 bg-accent/80" />
            <span className="absolute top-0 bottom-0 left-[40%] w-px bg-fg" />
          </div>
          <div className="grid grid-cols-12 gap-1">
            <div className="col-span-4 h-2.5 rounded-[3px] bg-surface-2 border border-border" />
            <div className="col-span-3 h-2.5 rounded-[3px] bg-accent-soft border border-accent/25" />
            <div className="col-span-5 h-2.5 rounded-[3px] bg-surface-2 border border-border" />
          </div>
          <div className="grid grid-cols-12 gap-1">
            <div className="col-span-6 h-1.5 rounded-[2px] bg-surface border border-border" />
            <div className="col-span-4 h-1.5 rounded-[2px] bg-surface border border-border" />
            <div className="col-span-2 h-1.5 rounded-[2px] bg-surface border border-border" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} relative overflow-hidden rounded-xl border border-border bg-surface-2`}
    >
      {loaded ? (
        <iframe
          src={
            autoPlay
              ? `${getYouTubeNoCookieEmbedUrl(videoId)}${getYouTubeNoCookieEmbedUrl(videoId).includes("?") ? "&" : "?"}autoplay=1`
              : getYouTubeNoCookieEmbedUrl(videoId)
          }
          title={title}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          aria-label={`Play video: ${title}`}
          className="group relative h-full w-full cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getYouTubeThumbnailUrl(videoId)}
            alt={title}
            className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
            loading="lazy"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 transition-colors duration-200 group-hover:bg-black/45">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-fg text-bg">
              <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
            </span>
            {duration ? (
              <span className="rounded-md bg-black/70 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">
                {duration}
              </span>
            ) : null}
          </div>
        </button>
      )}
    </div>
  );
}
