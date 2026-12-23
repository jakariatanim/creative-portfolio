import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";

export const PBKDF2_ITERATIONS = 600_000;
export const PBKDF2_KEYLEN = 32;
export const PBKDF2_DIGEST = "sha256";
export const SESSION_COOKIE_NAME = "cp_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  uid: number;
  sv: number;
  exp: number;
}

export interface AdminSessionUser {
  id: number;
  username: string;
  sessionVersion: number;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be set and at least 16 characters long");
  }
  return secret;
}

export function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt ?? crypto.randomBytes(32).toString("hex");
  const derived = crypto.pbkdf2Sync(
    password,
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST,
  );
  return { hash: derived.toString("hex"), salt };
}

export function verifyPassword(
  password: string,
  expectedHash: string,
  salt: string,
): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
}

export function createSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.uid !== "number" ||
      typeof parsed.sv !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() > parsed.exp * 1000) return null;
    return { uid: parsed.uid, sv: parsed.sv, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function extractCookieFromRequest(req: Request, name: string): string | null {
  const header = req.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export async function getAdminFromToken(
  token: string | null | undefined,
): Promise<AdminSessionUser | null> {
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const [user] = await db
    .select({
      id: adminUsers.id,
      username: adminUsers.username,
      sessionVersion: adminUsers.sessionVersion,
    })
    .from(adminUsers)
    .where(eq(adminUsers.id, payload.uid));

  if (!user || user.sessionVersion !== payload.sv) return null;
  return user;
}

export async function getServerSession(): Promise<AdminSessionUser | null> {
  const jar = await cookies();
  return getAdminFromToken(jar.get(SESSION_COOKIE_NAME)?.value);
}

export async function requireAdminApi(
  req: Request,
): Promise<
  | { admin: AdminSessionUser; response: null }
  | { admin: null; response: NextResponse }
> {
  const token = extractCookieFromRequest(req, SESSION_COOKIE_NAME);
  const admin = await getAdminFromToken(token);
  if (!admin) {
    return {
      admin: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { admin, response: null };
}

/**
 * Check Origin header on state-changing requests to prevent CSRF.
 */
export function verifyOrigin(req: Request): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    // Allow non-browser requests only if explicitly no Origin in test? Better: require Origin in browser flows.
    return NextResponse.json({ error: "Missing Origin header" }, { status: 403 });
  }

  const allowedHosts = new Set<string>();
  const reqHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (reqHost) allowedHosts.add(reqHost.toLowerCase());

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    if (!allowedHosts.has(originHost)) {
      return NextResponse.json({ error: "Forbidden Origin" }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid Origin header" }, { status: 403 });
  }

  return null;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}
