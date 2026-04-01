import { NextRequest, NextResponse } from "next/server";

import { getLawDetail } from "@/lib/law-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const result = await getLawDetail(id);

  if (!result.item) {
    return NextResponse.json({ error: { code: "LAW_NOT_FOUND", message: "법령을 찾을 수 없습니다." } }, { status: 404 });
  }

  return NextResponse.json(result);
}
