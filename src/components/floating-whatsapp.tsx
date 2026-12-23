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
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full border-2 border-border bg-accent px-4 text-sm font-bold text-accent-fg shadow-[4px_4px_0_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
