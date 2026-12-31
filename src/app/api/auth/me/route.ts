import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isEmailAllowed } from "@/lib/admin-auth";
import {
  getUserFromRequest,
  isGoogleOAuthConfigured,
  USER_COOKIE_NAME,
} from "@/lib/user-auth";
import { dbGetOrdersByEmail } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  const googleConfigured = isGoogleOAuthConfigured();
  if (!user) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      isAdmin: false,
      googleConfigured,
      orders: [],
    });
  }

  const orders = await dbGetOrdersByEmail(user.email);
  return NextResponse.json({
    authenticated: true,
    user,
    isAdmin: isEmailAllowed(user.email),
    googleConfigured,
    orders,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(USER_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  res.cookies.set(ADMIN_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}
