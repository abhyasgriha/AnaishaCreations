import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAppOrigin,
  isGoogleOAuthConfigured,
  OAUTH_STATE_COOKIE,
} from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawNext = searchParams.get("next") || "/account";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";
  const origin = getAppOrigin(req);

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(`${origin}/account?oauth=setup`);
  }

  const nonce = crypto.randomBytes(16).toString("hex");
  const statePayload = Buffer.from(JSON.stringify({ nonce, next: safeNext }), "utf8").toString(
    "base64url"
  );
  const redirectUri = `${origin}/api/auth/google/callback`;

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("access_type", "online");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", statePayload);

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set(OAUTH_STATE_COOKIE, nonce, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
