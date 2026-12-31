import { NextRequest, NextResponse } from "next/server";
import type { OrderRecord, PaymentStatus } from "@/lib/types";
import { getAdminFromRequest } from "@/lib/admin-auth";
import {
  dbCreateOrder,
  dbGetOrderById,
  dbGetOrders,
  dbUpdateOrder,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();

  if (id) {
    const found = await dbGetOrderById(id);
    if (!found) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: found });
  }

  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await dbGetOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<OrderRecord>;
    if (
      !body.customerName ||
      !body.phone ||
      !body.address ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
    }

    const method: OrderRecord["paymentMethod"] =
      body.paymentMethod === "COD" || body.paymentMethod === "WHATSAPP"
        ? body.paymentMethod
        : "UPI";

    const cleanUtr = body.upiUtr ? String(body.upiUtr).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32) : undefined;
    const paymentStatus: PaymentStatus =
      method === "COD"
        ? "COD_DUE"
        : method === "UPI" && cleanUtr
          ? "PENDING_VERIFICATION"
          : "AWAITING_PAYMENT";

    const record: OrderRecord = {
      id: body.id || `AC-2027-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: body.createdAt || new Date().toISOString(),
      customerName: String(body.customerName).slice(0, 120),
      phone: String(body.phone).slice(0, 30),
      email: body.email ? String(body.email).slice(0, 120) : undefined,
      city: String(body.city || "").slice(0, 80),
      pincode: String(body.pincode || "").slice(0, 12),
      address: String(body.address).slice(0, 400),
      paymentMethod: method,
      paymentStatus,
      upiUtr: cleanUtr,
      promoCode: body.promoCode ? String(body.promoCode).slice(0, 24) : undefined,
      promoDiscount: Number(body.promoDiscount) || 0,
      status: "CONFIRMED",
      total: Number(body.total) || 0,
      items: body.items,
    };
    const saved = await dbCreateOrder(record);
    return NextResponse.json({ order: saved }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      id?: string;
      status?: OrderRecord["status"];
      paymentStatus?: PaymentStatus;
    };
    const allowedStatus: OrderRecord["status"][] = [
      "CONFIRMED",
      "WEAVER_CHECK",
      "SHIPPED",
      "DELIVERED",
    ];
    const allowedPay: PaymentStatus[] = [
      "PENDING_VERIFICATION",
      "PAID",
      "COD_DUE",
      "AWAITING_PAYMENT",
      "REFUNDED",
    ];
    if (!body.id) {
      return NextResponse.json({ error: "Order ID required" }, { status: 400 });
    }
    const patch: { status?: OrderRecord["status"]; paymentStatus?: PaymentStatus } = {};
    if (body.status && allowedStatus.includes(body.status)) patch.status = body.status;
    if (body.paymentStatus && allowedPay.includes(body.paymentStatus)) {
      patch.paymentStatus = body.paymentStatus;
    }
    if (!patch.status && !patch.paymentStatus) {
      return NextResponse.json({ error: "Nothing valid to update" }, { status: 400 });
    }

    const updated = await dbUpdateOrder(body.id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
