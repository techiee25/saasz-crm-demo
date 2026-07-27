import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(request, { params }) {
  const { id } = await params;
  const updates = await request.json();
  const lead = db.updateLead(id, updates);

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json(lead);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const ok = db.deleteLead(id);

  if (!ok) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
