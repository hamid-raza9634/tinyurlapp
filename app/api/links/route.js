import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import Link from "@/models/Link";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function makeCode() {
  return randomBytes(5).toString("base64url").slice(0, 7);
}

function validHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    await connectDB();
    const links = await Link.find({}).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ links: links.map((item) => ({ ...item, _id: item._id.toString() })) });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to fetch links." }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const originalUrl = typeof body.url === "string" ? body.url.trim() : "";
    if (!originalUrl || originalUrl.length > 2048 || !validHttpUrl(originalUrl)) {
      return NextResponse.json({ error: "Enter a valid URL starting with http:// or https://." }, { status: 400 });
    }
    await connectDB();
    let saved = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        saved = await Link.create({ originalUrl, code: makeCode() });
        break;
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
    if (!saved) throw new Error("Could not generate a unique short code. Please try again.");
    const base = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/$/, "");
    return NextResponse.json({
      link: {
        _id: saved._id.toString(),
        originalUrl: saved.originalUrl,
        code: saved.code,
        clicks: saved.clicks,
        createdAt: saved.createdAt,
        shortUrl: `${base}/${saved.code}`,
      },
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to create short link." }, { status: 503 });
  }
}
