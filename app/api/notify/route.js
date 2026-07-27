import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendNotificationToAll } from "@/lib/push";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const subs = db.getSubscriptions();

  if (subs.length === 0) {
    return NextResponse.json(
      { error: "No subscribed devices yet. Tap 'Enable Notifications' first." },
      { status: 400 }
    );
  }

  await sendNotificationToAll(subs, {
    title: body.title || "Sales CRM Demo",
    body: body.body || "This is a test push notification 🎉",
  });

  return NextResponse.json({ success: true, sentTo: subs.length });
}
