import { NextResponse } from "next/server";

import { getTopics } from "@/lib/law-api";

export async function GET() {
  const items = await getTopics();
  return NextResponse.json({ items });
}
