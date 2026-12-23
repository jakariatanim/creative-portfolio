import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_PDF_TYPE = "application/pdf";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const signUploadSchema = z.object({
  folder: z.enum(["creative-portfolio/images", "creative-portfolio/cv", "creative-portfolio/logos"]).default("creative-portfolio/images"),
  mimeType: z.string().trim().min(1).max(100),
  fileSize: z.number().int().positive(),
});

export async function POST(req: Request) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { response } = await requireAdminApi(req);
  if (response) return response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = signUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { folder, mimeType, fileSize } = parsed.data;
  const normalizedMime = mimeType.toLowerCase();

  // Explicitly block SVG per PLAN §6
  if (normalizedMime.includes("svg")) {
    return NextResponse.json({ error: "SVG uploads are not allowed" }, { status: 400 });
  }

  const isPdf = normalizedMime === ALLOWED_PDF_TYPE;
  const isImage = ALLOWED_IMAGE_TYPES.has(normalizedMime);

  if (!isPdf && !isImage) {
    return NextResponse.json(
      { error: "Allowed types: JPEG, PNG, WebP, AVIF, or PDF" },
      { status: 400 },
    );
  }

  if (isImage && fileSize > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image exceeds 8 MB limit" }, { status: 400 });
  }
  if (isPdf && fileSize > MAX_PDF_BYTES) {
    return NextResponse.json({ error: "PDF exceeds 10 MB limit" }, { status: 400 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary credentials are not configured on the server" },
      { status: 503 },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
    resourceType: isPdf ? "raw" : "image",
  });
}
