export type LawStatus = "현행" | "시행예정" | "연혁";

export type Topic = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  accent: string;
};

export type LawSummary = {
  id: string;
  mst?: string;
  title: string;
  ministry?: string;
  category?: string;
  promulgationDate?: string;
  effectiveDate?: string;
  status: LawStatus;
  sourceLink: string;
  topicSlugs: string[];
  summary?: string;
};

export type LawDetail = LawSummary & {
  officialTitle?: string;
  contactAgency?: string;
  aiSummaryPending?: boolean;
  relatedLaws: LawSummary[];
};

export type ApiError = {
  message: string;
  code: string;
  details?: string;
};

export type SearchFilters = {
  query?: string;
  ministry?: string;
  status?: LawStatus | "전체";
  topic?: string;
  sort?: "relevance" | "effectiveDate";
};

export type SearchResult = {
  items: LawSummary[];
  total: number;
  fromMock: boolean;
  warning?: string;
};
