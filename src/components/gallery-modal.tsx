"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, X } from "lucide-react";

export interface GalleryItem {
  id: number;
  url: string;
  alt: string;
  caption: string;
  aspectRatio?: string;
}

interface GalleryModalProps {
  items: GalleryItem[];
}

export function GalleryModal({ items }: GalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const validItems = items.filter((item) => item.url.trim().length > 0);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx + 1) % validItems.length,
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + validItems.length) % validItems.length,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, validItems.length]);

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => {
          const hasImage = item.url.trim().length > 0;
          const validIdx = validItems.findIndex((v) => v.id === item.id);

          if (!hasImage) {
            return (
              <div
                key={item.id}
                className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-border bg-surface-2 p-6 text-center"
              >
                <ImageIcon className="h-7 w-7 text-muted" aria-hidden="true" />
                <p className="text-sm font-medium text-fg">{item.alt || "Gallery image placeholder"}</p>
                {item.caption ? (
                  <p className="text-xs text-muted">{item.caption}</p>
                ) : null}
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(validIdx)}
              className="group overflow-hidden rounded-[14px] border-2 border-border bg-surface text-left cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.alt || "Project gallery image"}
                className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                loading="lazy"
              />
              {item.caption ? (
                <p className="border-t-2 border-border px-4 py-2.5 text-xs text-muted">
                  {item.caption}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeIndex !== null && validItems[activeIndex] ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={validItems[activeIndex].alt || "Image preview"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border-2 border-border bg-surface p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close image modal"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-border bg-surface text-fg hover:bg-surface-2 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validItems[activeIndex].url}
              alt={validItems[activeIndex].alt || "Project preview"}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />

            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="text-sm text-muted">
                {validItems[activeIndex].caption || validItems[activeIndex].alt}
              </p>
              {validItems.length > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + validItems.length) % validItems.length,
                      )
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-border bg-surface hover:bg-surface-2 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % validItems.length)
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-border bg-surface hover:bg-surface-2 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
