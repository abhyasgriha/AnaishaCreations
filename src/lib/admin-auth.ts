import crypto from "crypto";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "anaisha_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Rate limiting: 5 failed attempts -> 15 min lockout per IP
const attempts = new Map<string, { count: number; lockedUntil: number }>();

/**
 * STRICT EMAIL ALLOWLIST
 * Only emails listed in ADMIN_ALLOWED_EMAILS (comma-separated env var)
 * can access /admin or mutate store data. Every other email is rejected with 403.
 */
export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || "abhyasgriha@gmail.com";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowed(email: string): boolean {
  const clean = email.trim().toLowerCase();
  if (!clean) return false;
  return getAllowedAdminEmails().includes(clean);
}

function getSigningSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "anaisha-dev-session-secret-change-in-prod";
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "AnaishaAdmin@2027";
}

export function isUsingDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createAdminSessionToken(email: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): { email: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expected = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    if (!isEmailAllowed(parsed.email)) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function getAdminFromRequest(req: NextRequest): { email: string } | null {
  const cookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(cookie);
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const entry = attempts.get(ip);
  if (!entry) return { allowed: true };
  if (Date.now() < entry.lockedUntil) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.lockedUntil - Date.now()) / 1000),
    };
  }
  if (entry.lockedUntil > 0 && Date.now() >= entry.lockedUntil) {
    attempts.delete(ip);
  }
  return { allowed: true };
}

export function recordFailedAttempt(ip: string) {
  const entry = attempts.get(ip) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= 5) {
    entry.lockedUntil = Date.now() + 15 * 60 * 1000;
    entry.count = 0;
  }
  attempts.set(ip, entry);
}

export function clearFailedAttempts(ip: string) {
  attempts.delete(ip);
}
