import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  try {
    const result = await pool.query<{
      id: number;
      name: string;
      email: string;
    }>("SELECT id, name, email FROM users WHERE id = $1", [auth.userId]);

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "User retrieved successfully",
        data: result.rows[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Myself error:", error);
    return NextResponse.json(
      { message: "Failed to retrieve user" },
      { status: 500 }
    );
  }
}
