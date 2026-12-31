import { NextRequest, NextResponse } from "next/server";
import type { Product } from "@/lib/types";
import { getAdminFromRequest } from "@/lib/admin-auth";
import { dbDeleteProduct, dbGetProducts, dbUpsertProduct } from "@/lib/db";

export async function GET() {
  const products = await dbGetProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.name || !body.price || !body.category) {
      return NextResponse.json({ error: "Name, price, and category are required" }, { status: 400 });
    }
    const slug =
      body.slug?.trim() ||
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const id = body.id?.trim() || `ac-${Date.now()}`;
    const sku = body.sku?.trim() || `AC-${Math.floor(100 + Math.random() * 900)}`;

    const product: Product = {
      id,
      sku,
      slug,
      name: body.name.trim(),
      category: body.category,
      productType: body.productType === "Unstitched Suit Set" ? "Unstitched Suit Set" : "Saree",
      price: Math.max(1, Number(body.price)),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      stock: Math.max(0, Number(body.stock ?? 1)),
      featured: Boolean(body.featured),
      bestseller: Boolean(body.bestseller),
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/products/katan-red.jpg"],
      color: body.color?.trim() || "Sindoor Red",
      colorHex: body.colorHex?.trim() || "#8B1E24",
      shade: body.shade || "red",
      fabric: body.fabric?.trim() || "100% Pure Mulberry Silk",
      weaveType: body.weaveType?.trim() || "Handloom Banarasi Weave",
      zariType: body.zariType?.trim() || "Antique Gold Zari",
      loomHours: Math.max(1, Number(body.loomHours ?? 80)),
      blouseIncluded: body.blouseIncluded !== false,
      lengthMeters: Number(body.lengthMeters ?? 6.3),
      occasion: Array.isArray(body.occasion) && body.occasion.length > 0 ? body.occasion : ["Festive"],
      weaverCluster: body.weaverCluster?.trim() || "Madanpura, Varanasi",
      shortDescription:
        body.shortDescription?.trim() || "Handwoven Banarasi pure silk piece from Varanasi.",
      story: body.story?.trim() || "Crafted by fourth-generation master weavers in Kashi.",
      careInstructions: Array.isArray(body.careInstructions)
        ? body.careInstructions
        : ["Dry clean only."],
    };

    const saved = await dbUpsertProduct(product);
    return NextResponse.json({ product: saved }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to save product" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }
  const ok = await dbDeleteProduct(id);
  if (!ok) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
