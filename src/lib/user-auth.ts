import crypto from "crypto";
import { NextRequest } from "next/server";

export const USER_COOKIE_NAME = "anaisha_user_session";
export const OAUTH_STATE_COOKIE = "anaisha_oauth_state";
const USER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

function getSigningSecret(): string {
  return (
    process.env.USER_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    "anaisha-dev-user-secret-change-in-prod"
  );
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(data).digest("base64url");
}

export function createUserSessionToken(user: AuthUser): string {
  const payload = JSON.stringify({
    ...user,
    exp: Date.now() + USER_SESSION_TTL_MS,
  });
  const b64 = Buffer.from(payload, "utf8").toString("base64url");
  return `${b64}.${sign(b64)}`;
}

export function verifyUserSessionToken(token: string | undefined): AuthUser | null {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = sign(b64);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as AuthUser & {
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return {
      id: parsed.id,
      email: parsed.email,
      name: parsed.name,
      picture: parsed.picture,
    };
  } catch {
    return null;
  }
}

export function getUserFromRequest(req: NextRequest): AuthUser | null {
  const token = req.cookies.get(USER_COOKIE_NAME)?.value;
  return verifyUserSessionToken(token);
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function getAppOrigin(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3456";
  const proto =
    req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
