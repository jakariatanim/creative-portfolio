export interface FooterConfig {
  showPrivacy: boolean;
  privacyLabel: string;
  showBackToTop: boolean;
  backToTopLabel: string;
}

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  showPrivacy: true,
  privacyLabel: "Privacy",
  showBackToTop: true,
  backToTopLabel: "Back to top",
};

export function parseFooterConfig(raw: unknown): FooterConfig {
  if (typeof raw !== "string" || !raw.trim().startsWith("{")) {
    return DEFAULT_FOOTER_CONFIG;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<FooterConfig>;
    return {
      showPrivacy: parsed.showPrivacy !== false,
      privacyLabel:
        typeof parsed.privacyLabel === "string" && parsed.privacyLabel.trim()
          ? parsed.privacyLabel
          : DEFAULT_FOOTER_CONFIG.privacyLabel,
      showBackToTop: parsed.showBackToTop !== false,
      backToTopLabel:
        typeof parsed.backToTopLabel === "string" && parsed.backToTopLabel.trim()
          ? parsed.backToTopLabel
          : DEFAULT_FOOTER_CONFIG.backToTopLabel,
    };
  } catch {
    return DEFAULT_FOOTER_CONFIG;
  }
}

export function serializeFooterConfig(cfg: FooterConfig): string {
  return JSON.stringify(cfg);
}
