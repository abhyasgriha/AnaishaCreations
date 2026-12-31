import { NextRequest, NextResponse } from "next/server";
import type { StoreSettings } from "@/lib/types";
import { getAdminFromRequest } from "@/lib/admin-auth";
import { dbGetSettings, dbUpdateSettings } from "@/lib/db";

export async function GET() {
  const settings = await dbGetSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const patch = (await req.json()) as Partial<StoreSettings>;
    const updated = await dbUpdateSettings(patch);
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
