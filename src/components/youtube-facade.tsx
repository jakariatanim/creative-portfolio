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
}

export function YouTubeFacade({
  url,
  title,
  aspectRatio = "16:9",
  duration,
}: YouTubeFacadeProps) {
  const [loaded, setLoaded] = useState(false);
  const videoId = extractYouTubeId(url);
  const aspectClass =
    aspectRatio === "9:16"
      ? "aspect-[9/16] max-w-[340px] mx-auto"
      : "aspect-video w-full";

  if (!videoId) {
    return (
      <div
        className={`${aspectClass} flex flex-col items-center justify-center gap-3 rounded-[14px] border-2 border-dashed border-border bg-accent-soft/60 p-6 text-center`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-fg">
          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-fg">{title}</p>
          <p className="text-xs text-muted">
            YouTube Unlisted facade ({aspectRatio}) — add link in /admin
          </p>
        </div>
        {duration ? (
          <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
            {duration}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} relative overflow-hidden rounded-[14px] border-2 border-border bg-surface-2`}
    >
      {loaded ? (
        <iframe
          src={getYouTubeNoCookieEmbedUrl(videoId)}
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
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 transition-colors group-hover:bg-black/50">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg transition-transform group-hover:scale-105">
              <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
            </span>
            {duration ? (
              <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-xs font-semibold text-white">
                {duration}
              </span>
            ) : null}
          </div>
        </button>
      )}
    </div>
  );
}
