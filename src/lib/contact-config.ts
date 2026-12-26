export type ContactSendMode = "email" | "whatsapp" | "both";

export interface ContactFormConfig {
  showService: boolean;
  showBudget: boolean;
  sendMode: ContactSendMode;
  buttonText: string;
  introText: string;
  responseTime: string;
  availability: string;
  location: string;
}

export const DEFAULT_CONTACT_CONFIG: ContactFormConfig = {
  showService: true,
  showBudget: true,
  sendMode: "email",
  buttonText: "Send inquiry",
  introText: "Send a brief and I will reply as soon as possible.",
  responseTime: "Usually within 24 hours",
  availability: "Open for freelance & monthly retainers",
  location: "Bangladesh (GMT+6) · Remote worldwide",
};

export function parseContactConfig(raw: unknown): ContactFormConfig {
  if (typeof raw !== "string" || !raw.trim().startsWith("{")) {
    return {
      ...DEFAULT_CONTACT_CONFIG,
      introText:
        typeof raw === "string" && raw.trim()
          ? raw.trim()
          : DEFAULT_CONTACT_CONFIG.introText,
    };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ContactFormConfig>;
    const sendMode: ContactSendMode =
      parsed.sendMode === "whatsapp" || parsed.sendMode === "both"
        ? parsed.sendMode
        : "email";
    return {
      showService: parsed.showService !== false,
      showBudget: parsed.showBudget !== false,
      sendMode,
      buttonText:
        typeof parsed.buttonText === "string" && parsed.buttonText.trim()
          ? parsed.buttonText.trim()
          : DEFAULT_CONTACT_CONFIG.buttonText,
      introText:
        typeof parsed.introText === "string"
          ? parsed.introText
          : DEFAULT_CONTACT_CONFIG.introText,
      responseTime:
        typeof parsed.responseTime === "string"
          ? parsed.responseTime
          : DEFAULT_CONTACT_CONFIG.responseTime,
      availability:
        typeof parsed.availability === "string"
          ? parsed.availability
          : DEFAULT_CONTACT_CONFIG.availability,
      location:
        typeof parsed.location === "string"
          ? parsed.location
          : DEFAULT_CONTACT_CONFIG.location,
    };
  } catch {
    return DEFAULT_CONTACT_CONFIG;
  }
}

export function serializeContactConfig(cfg: ContactFormConfig): string {
  return JSON.stringify({
    showService: Boolean(cfg.showService),
    showBudget: Boolean(cfg.showBudget),
    sendMode: cfg.sendMode,
    buttonText: cfg.buttonText.trim() || DEFAULT_CONTACT_CONFIG.buttonText,
    introText: cfg.introText.trim(),
    responseTime: cfg.responseTime.trim(),
    availability: cfg.availability.trim(),
    location: cfg.location.trim(),
  });
}
