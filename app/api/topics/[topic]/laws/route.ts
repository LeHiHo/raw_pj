import { NextRequest, NextResponse } from "next/server";

import { getTopicLaws } from "@/lib/law-api";

type RouteContext = {
  params: Promise<{ topic: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { topic } = await context.params;
  const result = await getTopicLaws(topic);

  if (!result.topic) {
    return NextResponse.json({ error: { code: "TOPIC_NOT_FOUND", message: "주제를 찾을 수 없습니다." } }, { status: 404 });
  }

  return NextResponse.json(result);
}
