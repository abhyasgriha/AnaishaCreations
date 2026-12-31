import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { DEFAULT_SETTINGS } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawAmt = Number(searchParams.get("amount") || "0");
  const amount = Number.isFinite(rawAmt) && rawAmt > 0 ? rawAmt.toFixed(2) : "1.00";
  const ref = (searchParams.get("ref") || "AnaishaOrder").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 24);

  const upiUri = `upi://pay?pa=${encodeURIComponent(DEFAULT_SETTINGS.upiId)}&pn=${encodeURIComponent(
    DEFAULT_SETTINGS.upiPayeeName
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order ${ref}`)}`;

  const svg = await QRCode.toString(upiUri, {
    type: "svg",
    margin: 2,
    width: 240,
    color: { dark: "#1E1510", light: "#FBF7F0" },
  });

  return new NextResponse(svg, {
    status: 200,
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "no-store" },
  });
}
