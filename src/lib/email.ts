export interface ContactEmailInput {
  name: string;
  email: string;
  service: string;
  budget: string;
  body: string;
}

export interface EmailSendResult {
  sent: boolean;
  error: string;
}

export async function sendContactNotification(
  input: ContactEmailInput,
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || "onboarding@resend.dev";

  if (!apiKey || !toEmail) {
    return {
      sent: false,
      error: "Email notification not configured (RESEND_API_KEY / CONTACT_TO_EMAIL missing)",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: input.email,
        subject: `New Portfolio Inquiry from ${input.name}`,
        text: [
          `Name: ${input.name}`,
          `Email: ${input.email}`,
          `Service: ${input.service || "Not specified"}`,
          `Budget: ${input.budget || "Not specified"}`,
          "",
          input.body,
        ].join("\n"),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "Unknown error");
      return {
        sent: false,
        error: `Resend HTTP ${res.status}: ${errText.slice(0, 200)}`,
      };
    }

    return { sent: true, error: "" };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message.slice(0, 200) : "Email send failed",
    };
  }
}
