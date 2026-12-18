import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query<{
      id: number;
      name: string;
      slug: string;
      description: string;
      details: string;
      price_cents: number;
      images: string[];
      stock: number;
    }>(`
      SELECT id, name, slug, description, details, price_cents, images, stock
      FROM products
      WHERE is_active = TRUE
      ORDER BY created_at DESC
    `);

    return NextResponse.json({ products: result.rows });
  } catch (error) {
    console.error("Public products GET error:", error);
    return NextResponse.json(
      { message: "Failed to load products" },
      { status: 500 }
    );
  }
}
