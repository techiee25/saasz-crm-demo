import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request) {
  const sub = await request.json();

  if (!sub || !sub.endpoint) {
    return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  }

  db.addSubscription(sub);
  return NextResponse.json({ success: true });
}

export async function GET() {
  // Expose the public VAPID key to the client
  return NextResponse.json({
    publicKey: process.env.VAPID_PUBLIC_KEY || "",
  });
}
