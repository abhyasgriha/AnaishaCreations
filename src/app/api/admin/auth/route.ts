import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  clearFailedAttempts,
  createAdminSessionToken,
  getAdminFromRequest,
  getAdminPassword,
  isEmailAllowed,
  isUsingDefaultPassword,
  recordFailedAttempt,
} from "@/lib/admin-auth";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({
    authenticated: true,
    email: admin.email,
    usingDefaultPassword: isUsingDefaultPassword(),
  });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    // Strict email allowlist check FIRST
    if (!isEmailAllowed(email)) {
      recordFailedAttempt(ip);
      return NextResponse.json(
        { error: "Access denied. This email is not authorized for Anaisha Admin." },
        { status: 403 }
      );
    }

    if (password !== getAdminPassword()) {
      recordFailedAttempt(ip);
      return NextResponse.json({ error: "Invalid admin password." }, { status: 401 });
    }

    clearFailedAttempts(ip);
    const token = createAdminSessionToken(email);
    const res = NextResponse.json({
      authenticated: true,
      email,
      usingDefaultPassword: isUsingDefaultPassword(),
    });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
