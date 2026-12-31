import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isEmailAllowed,
} from "@/lib/admin-auth";
import {
  createUserSessionToken,
  getAppOrigin,
  isGoogleOAuthConfigured,
  OAUTH_STATE_COOKIE,
  USER_COOKIE_NAME,
} from "@/lib/user-auth";
import { dbUpsertUser } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const stateParam = searchParams.get("state");
  const oauthError = searchParams.get("error");
  const origin = getAppOrigin(req);

  if (oauthError || !code || !stateParam || !isGoogleOAuthConfigured()) {
    return NextResponse.redirect(`${origin}/account?oauth=cancelled`);
  }

  // Verify CSRF state cookie
  let nextPath = "/account";
  try {
    const decoded = JSON.parse(Buffer.from(stateParam, "base64url").toString("utf8")) as {
      nonce?: string;
      next?: string;
    };
    const expectedNonce = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
    if (!expectedNonce || !decoded.nonce || decoded.nonce !== expectedNonce) {
      return NextResponse.redirect(`${origin}/account?oauth=state_error`);
    }
    if (decoded.next && decoded.next.startsWith("/") && !decoded.next.startsWith("//")) {
      nextPath = decoded.next;
    }
  } catch {
    return NextResponse.redirect(`${origin}/account?oauth=state_error`);
  }

  const redirectUri = `${origin}/api/auth/google/callback`;

  try {
    // Exchange authorization code for access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/account?oauth=token_error`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${origin}/account?oauth=token_error`);
    }

    // Fetch verified Google user profile
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!profileRes.ok) {
      return NextResponse.redirect(`${origin}/account?oauth=profile_error`);
    }

    const profile = (await profileRes.json()) as {
      id?: string;
      email?: string;
      verified_email?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.email || !profile.id) {
      return NextResponse.redirect(`${origin}/account?oauth=profile_error`);
    }

    const user = {
      id: `google_${profile.id}`,
      email: profile.email.toLowerCase(),
      name: profile.name || profile.email.split("@")[0],
      picture: profile.picture,
    };

    await dbUpsertUser(user);

    const userToken = createUserSessionToken(user);
    const isOwner = Boolean(profile.verified_email) && isEmailAllowed(user.email);

    // If user tried to open /admin with a non-allowlisted Google email, send to /account with notice
    const finalDest = nextPath.startsWith("/admin") && !isOwner
      ? `${origin}/account?oauth=admin_denied`
      : `${origin}${nextPath}`;

    const res = NextResponse.redirect(finalDest);
    res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(USER_COOKIE_NAME, userToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    // Owner email automatically gets signed Admin session via Google OAuth too!
    if (isOwner) {
      const adminToken = createAdminSessionToken(user.email);
      res.cookies.set(ADMIN_COOKIE_NAME, adminToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
      });
    }

    return res;
  } catch {
    return NextResponse.redirect(`${origin}/account?oauth=error`);
  }
}
