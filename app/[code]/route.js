import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Link from "@/models/Link";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const code = params.code;
  if (!/^[A-Za-z0-9_-]{4,20}$/.test(code)) {
    return NextResponse.redirect(new URL("/?error=invalid-link", request.url), 307);
  }
  try {
    await connectDB();
    const link = await Link.findOneAndUpdate(
      { code },
      { $inc: { clicks: 1 }, $set: { lastClickedAt: new Date() } },
      { new: true }
    );
    if (!link) return NextResponse.redirect(new URL("/?error=link-not-found", request.url), 307);
    return NextResponse.redirect(link.originalUrl, 302);
  } catch {
    return NextResponse.redirect(new URL("/?error=service-unavailable", request.url), 307);
  }
}
