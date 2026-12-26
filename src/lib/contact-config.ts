export type ContactSendMode = "email" | "whatsapp" | "both";

export interface ContactFormConfig {
  showService: boolean;
  showBudget: boolean;
  sendMode: ContactSendMode;
  buttonText: string;
}

export const DEFAULT_CONTACT_CONFIG: ContactFormConfig = {
  showService: true,
  showBudget: true,
  sendMode: "email",
  buttonText: "Send inquiry",
};

export function parseContactConfig(raw: unknown): ContactFormConfig {
  if (typeof raw !== "string" || !raw.trim().startsWith("{")) {
    return DEFAULT_CONTACT_CONFIG;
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
  });
}
