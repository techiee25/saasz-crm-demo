import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendNotificationToAll } from "@/lib/push";

export async function GET() {
  return NextResponse.json(db.getLeads());
}

export async function POST(request) {
  const body = await request.json();

  if (!body.name || !body.phone) {
    return NextResponse.json(
      { error: "name and phone are required" },
      { status: 400 }
    );
  }

  const lead = db.addLead(body);

  // Fire a push notification to all subscribed devices
  const subs = db.getSubscriptions();
  if (subs.length > 0) {
    try {
      await sendNotificationToAll(subs, {
        title: "New Lead Added",
        body: `${lead.name} (${lead.company || "No company"}) was just added.`,
      });
    } catch (err) {
      console.error("Push notification failed:", err);
    }
  }

  return NextResponse.json(lead, { status: 201 });
}
