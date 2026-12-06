import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Link from "@/models/Link";

export const runtime = "nodejs";

export async function DELETE(_request, { params }) {
  try {
    if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid link ID." }, { status: 400 });
    await connectDB();
    const deleted = await Link.findByIdAndDelete(params.id);
    if (!deleted) return NextResponse.json({ error: "Link not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to delete link." }, { status: 503 });
  }
}
