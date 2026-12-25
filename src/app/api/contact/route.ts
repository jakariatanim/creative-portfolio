import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { getClientIp } from "@/lib/auth";
import { sendContactNotification } from "@/lib/email";
import { consumeRateLimit } from "@/lib/rate-limit";

const CONTACT_MAX_ATTEMPTS = 5;
const CONTACT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  email: z.string().trim().email("Enter a valid email").max(160),
  service: z.string().trim().max(100).default(""),
  budget: z.string().trim().max(80).default(""),
  body: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  website: z.string().max(200).optional().default(""), // honeypot
});

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Honeypot trap: bots filling hidden field get silent 200 without DB write
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(req);
  const limit = await consumeRateLimit(
    `contact:${ip}`,
    CONTACT_MAX_ATTEMPTS,
    CONTACT_WINDOW_MS,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many inquiries. Please try again later." },
      { status: 429 },
    );
  }

  // 1. Save to database FIRST so no inquiry is ever lost
  const [saved] = await db
    .insert(messages)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      service: parsed.data.service,
      budget: parsed.data.budget,
      body: parsed.data.body,
      isRead: false,
      isArchived: false,
      emailSent: false,
      emailError: "",
    })
    .returning({ id: messages.id });

  // 2. Attempt email notification; update status regardless of email outcome
  const emailResult = await sendContactNotification(parsed.data);
  if (saved) {
    await db
      .update(messages)
      .set({
        emailSent: emailResult.sent,
        emailError: emailResult.error,
      })
      .where(eq(messages.id, saved.id));
  }

  return NextResponse.json({
    ok: true,
    id: saved?.id,
    emailSent: emailResult.sent,
  });
}
