import { NextRequest, NextResponse } from "next/server";

import { searchLaws } from "@/lib/law-api";
import { LawStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const result = await searchLaws({
    query: params.get("q") ?? undefined,
    topic: params.get("topic") ?? undefined,
    ministry: params.get("ministry") ?? undefined,
    status: (params.get("status") as LawStatus | "전체" | null) ?? undefined,
    sort: (params.get("sort") as "relevance" | "effectiveDate" | null) ?? undefined,
  });

  return NextResponse.json(result);
}
