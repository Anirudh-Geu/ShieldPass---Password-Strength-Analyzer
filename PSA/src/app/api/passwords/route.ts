import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/crypto/hash";
import {
  clearPasswordHistory,
  deletePasswordHash,
  getPasswordHistory,
  hashExists,
  insertPasswordHash,
  isPasswordReused,
} from "@/lib/db/client";

const MAX_PASSWORD_LENGTH = 128;

export async function GET() {
  try {
    const entries = await getPasswordHistory();
    return NextResponse.json({
      count: entries.length,
      entries: entries.map(({ id, createdAt }) => ({ id, createdAt })),
    });
  } catch (error) {
    console.error("Failed to fetch password history:", error);
    return NextResponse.json(
      { error: "Failed to load password history" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    if (password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: "Password exceeds maximum length of 128 characters" },
        { status: 400 }
      );
    }

    const reused = await isPasswordReused(password);
    if (reused) {
      return NextResponse.json(
        { error: "This password has already been saved. Reuse is not allowed." },
        { status: 409 }
      );
    }

    const hash = await hashPassword(password);

    if (await hashExists(hash)) {
      return NextResponse.json(
        { error: "This password hash already exists in the database." },
        { status: 409 }
      );
    }

    const id = await insertPasswordHash(hash);
    const entries = await getPasswordHistory();
    const saved = entries.find((e) => e.id === id);

    return NextResponse.json(
      {
        message: "Password saved securely (hashed with bcrypt).",
        id,
        createdAt: saved?.createdAt ?? new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to save password:", error);
    return NextResponse.json({ error: "Failed to save password" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");

    if (idParam) {
      const id = parseInt(idParam, 10);
      if (isNaN(id)) {
        return NextResponse.json({ error: "Invalid ID parameter" }, { status: 400 });
      }
      const deleted = await deletePasswordHash(id);
      if (!deleted) {
        return NextResponse.json({ error: "Password entry not found" }, { status: 404 });
      }
      return NextResponse.json({ message: "Password entry deleted successfully" });
    } else {
      await clearPasswordHistory();
      return NextResponse.json({ message: "Password history cleared successfully" });
    }
  } catch (error) {
    console.error("Failed to delete password entry:", error);
    return NextResponse.json({ error: "Failed to delete password entry" }, { status: 500 });
  }
}
