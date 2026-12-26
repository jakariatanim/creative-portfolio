import { MessageCircle } from "lucide-react";

interface FloatingWhatsAppProps {
  number: string;
  enabled: boolean;
}

export function FloatingWhatsApp({ number, enabled }: FloatingWhatsAppProps) {
  const digits = number.replace(/[^\d]/g, "");
  if (!enabled || !digits) return null;

  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-sm text-fg transition-colors duration-150 hover:bg-surface-2"
    >
      <MessageCircle className="h-4 w-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
