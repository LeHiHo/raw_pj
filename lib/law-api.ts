import { unstable_cache } from "next/cache";

import { MOCK_LAWS, getMockLawDetail } from "@/lib/mock-laws";
import { ENVIRONMENT_TOPICS } from "@/lib/topics";
import {
  ApiError,
  LawDetail,
  LawStatus,
  LawSummary,
  SearchFilters,
  SearchResult,
  Topic,
} from "@/lib/types";
import { compactText } from "@/lib/utils";

const LAW_SEARCH_ENDPOINT = "https://www.law.go.kr/DRF/lawSearch.do";
const LAW_DETAIL_ENDPOINT = "https://www.law.go.kr/DRF/lawService.do";

const DEFAULT_WARNING =
  "국가법령 Open API 키가 없어 목업 데이터를 보여주고 있습니다. .env.local에 LAW_API_OC를 설정하면 실데이터로 전환됩니다.";

function getApiCredential() {
  return process.env.LAW_API_OC;
}

function buildOfficialLawLink(law: { mst?: string; id?: string; title: string }) {
  if (law.mst) {
    return `https://www.law.go.kr/lsInfoP.do?lsiSeq=${encodeURIComponent(law.mst)}`;
  }

  if (law.id) {
    return `https://www.law.go.kr/lsInfoP.do?lsId=${encodeURIComponent(law.id)}`;
  }

  return `https://www.law.go.kr/lsSc.do?query=${encodeURIComponent(law.title)}`;
}

function toLawStatus(value?: string): LawStatus {
  const normalized = compactText(value);

  if (normalized.includes("예정")) {
    return "시행예정";
  }

  if (normalized.includes("연혁")) {
    return "연혁";
  }

  return "현행";
}

function topicMatches(item: LawSummary, topic?: string) {
  if (!topic || topic === "all") {
    return true;
  }

  return item.topicSlugs.includes(topic);
}

function applyFilters(items: LawSummary[], filters: SearchFilters) {
  const query = compactText(filters.query).toLowerCase();

  let results = items.filter((item) => {
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      compactText(item.summary).toLowerCase().includes(query) ||
      compactText(item.ministry).toLowerCase().includes(query);
    const matchesMinistry =
      !filters.ministry || filters.ministry === "전체" || item.ministry === filters.ministry;
    const matchesStatus =
      !filters.status || filters.status === "전체" || item.status === filters.status;

    return matchesQuery && matchesMinistry && matchesStatus && topicMatches(item, filters.topic);
  });

  if (filters.sort === "effectiveDate") {
    results = [...results].sort((a, b) => (b.effectiveDate ?? "").localeCompare(a.effectiveDate ?? ""));
  }

  return results;
}

function getTopicBySlug(slug: string) {
  return ENVIRONMENT_TOPICS.find((topic) => topic.slug === slug);
}

function normalizeSearchPayload(payload: unknown): LawSummary[] {
  const root = payload as Record<string, unknown>;
  const raw = root?.LawSearch ?? root?.lawSearch ?? root;
  const result = raw as Record<string, unknown>;
  const records = [
    ...(Array.isArray(result?.law) ? (result.law as Record<string, unknown>[]) : []),
    ...(Array.isArray(result?.laws) ? (result.laws as Record<string, unknown>[]) : []),
    ...(Array.isArray(result?.["법령"]) ? (result["법령"] as Record<string, unknown>[]) : []),
  ];

  const normalized = records.map((item, index): LawSummary | undefined => {
      const title = compactText(
        String(
          item.법령명한글 ?? item.법령명 ?? item.lawNameKor ?? item.LM ?? item.법령명약칭 ?? "",
        ),
      );

      if (!title) {
        return undefined;
      }

      const ministry = compactText(String(item.소관부처명 ?? item.minister ?? item.소관부처 ?? ""));
      const category = compactText(String(item.법종구분 ?? item.lawType ?? item.법종구분명 ?? ""));
      const promulgationDate = compactText(
        String(item.공포일자 ?? item.공포일 ?? item.promulgationDate ?? ""),
      );
      const effectiveDate = compactText(
        String(item.시행일자 ?? item.시행일 ?? item.effectiveDate ?? ""),
      );
      const status = toLawStatus(String(item.현행연혁코드명 ?? item.시행상태 ?? item.nw ?? ""));
      const mst = compactText(String(item.MST ?? item.lsiSeq ?? item.법령일련번호 ?? ""));
      const id = compactText(
        String((item.ID ?? item.법령ID ?? item.lawId ?? mst) || `law-${index}`),
      );
      const topicSlugs = ENVIRONMENT_TOPICS.filter((topic) =>
        topic.keywords.some((keyword) => title.includes(keyword)),
      ).map((topic) => topic.slug);

      return {
        id,
        mst,
        title,
        ministry,
        category,
        promulgationDate,
        effectiveDate,
        status,
        sourceLink: buildOfficialLawLink({ id, mst, title }),
        topicSlugs: topicSlugs.length > 0 ? topicSlugs : ["permit"],
        summary: ministry ? `${ministry} 소관 환경 법령입니다.` : "환경 실무에서 자주 조회되는 법령입니다.",
      } satisfies LawSummary;
    });

  return normalized.filter((item): item is LawSummary => item !== undefined);
}

function normalizeDetailPayload(payload: unknown): LawDetail | undefined {
  const root = payload as Record<string, unknown>;
  const law = (root?.법령 ?? root?.law ?? root) as Record<string, unknown>;
  const basicInfo = (law.기본정보 ?? law.basicInfo ?? {}) as Record<string, unknown>;
  const ministryNode = (basicInfo.소관부처 ?? {}) as Record<string, unknown>;
  const categoryNode = (basicInfo.법종구분 ?? {}) as Record<string, unknown>;
  const title = compactText(
    String(
      basicInfo.법령명_한글 ??
        law.법령명한글 ??
        law.법령명 ??
        law.제명 ??
        basicInfo.법령명약칭 ??
        "",
    ),
  );

  if (!title) {
    return undefined;
  }

  const mst = compactText(String(law.MST ?? law.lsiSeq ?? law.법령일련번호 ?? ""));
  const id = compactText(String((basicInfo.법령ID ?? law.ID ?? law.법령ID ?? mst) || title));
  const ministry = compactText(
    String(ministryNode.content ?? basicInfo.소관부처명 ?? law.소관부처명 ?? law.소관부처 ?? ""),
  );
  const category = compactText(
    String(categoryNode.content ?? basicInfo.법종구분명 ?? law.법종구분 ?? law.법종구분명 ?? ""),
  );
  const promulgationDate = compactText(
    String(basicInfo.공포일자 ?? law.공포일자 ?? law.공포일 ?? ""),
  );
  const effectiveDate = compactText(
    String(basicInfo.시행일자 ?? law.시행일자 ?? law.시행일 ?? ""),
  );
  const status = toLawStatus(
    String(law.현행연혁코드명 ?? law.현행연혁코드 ?? basicInfo.현행연혁코드 ?? law.시행상태 ?? ""),
  );
  const revisionReason = (law.제개정이유 ?? {}) as Record<string, unknown>;
  const summary = compactText(
    String(
      law.법령개요 ??
        revisionReason.제개정이유내용 ??
        revisionReason.content ??
        "",
    ),
  );
  const topicSlugs = ENVIRONMENT_TOPICS.filter((topic) =>
    topic.keywords.some((keyword) => title.includes(keyword)),
  ).map((topic) => topic.slug);

  const base: LawDetail = {
    id,
    mst,
    title,
    officialTitle: title,
    ministry,
    category,
    promulgationDate,
    effectiveDate,
    status,
    sourceLink: buildOfficialLawLink({ id, mst, title }),
    topicSlugs: topicSlugs.length > 0 ? topicSlugs : ["permit"],
    summary: summary || undefined,
    aiSummaryPending: !summary,
    relatedLaws: [],
  };

  return {
    ...base,
    relatedLaws: MOCK_LAWS.filter(
      (item) => item.id !== base.id && item.topicSlugs.some((slug) => base.topicSlugs.includes(slug)),
    ).slice(0, 3),
  };
}

async function fetchFromLawApi(
  endpoint: string,
  params: Record<string, string | number | undefined>,
  init?: RequestInit,
) {
  const credential = getApiCredential();

  if (!credential) {
    return null;
  }

  const url = new URL(endpoint);
  url.searchParams.set("OC", credential);
  url.searchParams.set("type", "JSON");

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    ...init,
    next: { revalidate: 60 },
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const error: ApiError = {
      code: "LAW_API_FAILED",
      message: "국가법령 Open API 호출에 실패했습니다.",
      details: `${response.status} ${response.statusText}`,
    };

    throw error;
  }

  return response.json();
}

export const getTopics = unstable_cache(
  async (): Promise<Topic[]> => ENVIRONMENT_TOPICS,
  ["environment-topics"],
  { revalidate: 3600 },
);

export async function searchLaws(filters: SearchFilters): Promise<SearchResult> {
  const query = compactText(filters.query);
  const credential = getApiCredential();

  if (!credential) {
    const items = applyFilters(MOCK_LAWS, filters);

    return {
      items,
      total: items.length,
      fromMock: true,
      warning: DEFAULT_WARNING,
    };
  }

  try {
    const payload = await fetchFromLawApi(LAW_SEARCH_ENDPOINT, {
      target: "eflaw",
      search: 1,
      query: query || "*",
      display: 50,
      page: 1,
      sort: filters.sort === "effectiveDate" ? "efdes" : "lasc",
      nw:
        filters.status === "현행"
          ? "3"
          : filters.status === "시행예정"
            ? "2"
            : filters.status === "연혁"
              ? "1"
              : undefined,
    });
    const normalized = applyFilters(normalizeSearchPayload(payload), filters);

    return {
      items: normalized,
      total: normalized.length,
      fromMock: false,
    };
  } catch (error) {
    const items = applyFilters(MOCK_LAWS, filters);

    return {
      items,
      total: items.length,
      fromMock: true,
      warning:
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "법령 검색 중 오류가 발생해 목업 데이터로 대체했습니다.",
    };
  }
}

export async function getTopicLaws(topicSlug: string) {
  const topic = getTopicBySlug(topicSlug);

  if (!topic) {
    return {
      topic: undefined,
      items: [] as LawSummary[],
      total: 0,
      fromMock: true,
      warning: "존재하지 않는 주제입니다.",
    };
  }

  const searchResult = await searchLaws({
    query: topic.keywords[0],
    topic: topicSlug,
    sort: "relevance",
  });

  return {
    topic,
    items: searchResult.items,
    total: searchResult.items.length,
    fromMock: searchResult.fromMock,
    warning: searchResult.warning,
  };
}

export async function getFeaturedLaws() {
  return MOCK_LAWS.slice(0, 4);
}

export async function getRecentLawUpdates() {
  return [...MOCK_LAWS]
    .sort((a, b) => (b.effectiveDate ?? "").localeCompare(a.effectiveDate ?? ""))
    .slice(0, 4);
}

export async function getLawDetail(id: string): Promise<{ item?: LawDetail; fromMock: boolean; warning?: string }> {
  const credential = getApiCredential();

  if (!credential) {
    return {
      item: getMockLawDetail(id),
      fromMock: true,
      warning: DEFAULT_WARNING,
    };
  }

  try {
    const payload = await fetchFromLawApi(LAW_DETAIL_ENDPOINT, {
      target: "law",
      ID: id,
    });
    const item = normalizeDetailPayload(payload);

    return {
      item: item ?? getMockLawDetail(id),
      fromMock: !item,
      warning: item ? undefined : "상세 응답을 해석하지 못해 목업 상세를 대신 표시했습니다.",
    };
  } catch (error) {
    return {
      item: getMockLawDetail(id),
      fromMock: true,
      warning:
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "법령 상세 조회 중 오류가 발생했습니다.",
    };
  }
}

export function getAvailableMinistries(items: LawSummary[]) {
  return ["전체", ...new Set(items.map((item) => item.ministry).filter(Boolean) as string[])];
}

export function getSearchWarning() {
  return getApiCredential() ? undefined : DEFAULT_WARNING;
}
