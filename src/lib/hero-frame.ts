export interface HeroImageFrame {
  x: number; // 0..100 (%)
  y: number; // 0..100 (%)
  scale: number; // 1..2.5
  height: number; // 220..520 (px on desktop)
  aspect: "portrait" | "wide";
  softFade: boolean;
}

export const DEFAULT_HERO_FRAME: HeroImageFrame = {
  x: 50,
  y: 22,
  scale: 1,
  height: 420,
  aspect: "portrait",
  softFade: true,
};

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function parseHeroFrame(raw: unknown): HeroImageFrame {
  if (typeof raw !== "string" || !raw.trim().startsWith("{")) {
    return DEFAULT_HERO_FRAME;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<HeroImageFrame>;
    return {
      x: typeof parsed.x === "number" ? clamp(Math.round(parsed.x), 0, 100) : 50,
      y: typeof parsed.y === "number" ? clamp(Math.round(parsed.y), 0, 100) : 22,
      scale:
        typeof parsed.scale === "number"
          ? clamp(Number(parsed.scale.toFixed(2)), 1, 2.5)
          : 1,
      height:
        typeof parsed.height === "number"
          ? clamp(Math.round(parsed.height), 220, 520)
          : 420,
      aspect: parsed.aspect === "wide" ? "wide" : "portrait",
      softFade: parsed.softFade !== false,
    };
  } catch {
    return DEFAULT_HERO_FRAME;
  }
}

export function serializeHeroFrame(frame: HeroImageFrame): string {
  return JSON.stringify({
    x: clamp(Math.round(frame.x), 0, 100),
    y: clamp(Math.round(frame.y), 0, 100),
    scale: clamp(Number(frame.scale.toFixed(2)), 1, 2.5),
    height: clamp(Math.round(frame.height), 220, 520),
    aspect: frame.aspect === "wide" ? "wide" : "portrait",
    softFade: Boolean(frame.softFade),
  });
}
