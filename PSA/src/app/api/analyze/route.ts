import { NextRequest, NextResponse } from "next/server";
import { analyzePassword } from "@/lib/password/analyzer";
import { isPasswordReused } from "@/lib/db/client";

const MAX_PASSWORD_LENGTH = 128;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";

    if (password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: "Password exceeds maximum length of 128 characters" },
        { status: 400 }
      );
    }

    const analysis = analyzePassword(password);
    const isReused = password.length > 0 ? await isPasswordReused(password) : false;

    return NextResponse.json({ ...analysis, isReused });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
