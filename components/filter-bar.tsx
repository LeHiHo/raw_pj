import Link from "next/link";

import { LawSummary } from "@/lib/types";
import { getAvailableMinistries } from "@/lib/law-api";

type FilterBarProps = {
  current: {
    q?: string;
    topic?: string;
    status?: string;
    ministry?: string;
    sort?: string;
  };
  items: LawSummary[];
};

const statuses = ["전체", "현행", "시행예정", "연혁"] as const;
const sorts = [
  { label: "관련도", value: "relevance" },
  { label: "최신 시행일", value: "effectiveDate" },
] as const;

export function FilterBar({ current, items }: FilterBarProps) {
  const ministries = getAvailableMinistries(items);

  function buildHref(key: string, value: string) {
    const params = new URLSearchParams();

    Object.entries(current).forEach(([paramKey, paramValue]) => {
      if (paramValue) {
        params.set(paramKey, paramValue);
      }
    });

    if (value === "전체" || value === "relevance") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    return `/search?${params.toString()}`;
  }

  return (
    <div className="filterWrap">
      <div className="filterRow">
        <span className="filterLabel">상태</span>
        {statuses.map((status) => (
          <Link
            key={status}
            className={current.status === status || (!current.status && status === "전체") ? "chip active" : "chip"}
            href={buildHref("status", status)}
          >
            {status}
          </Link>
        ))}
      </div>
      <div className="filterRow">
        <span className="filterLabel">부처</span>
        {ministries.map((ministry) => (
          <Link
            key={ministry}
            className={
              current.ministry === ministry || (!current.ministry && ministry === "전체")
                ? "chip active"
                : "chip"
            }
            href={buildHref("ministry", ministry)}
          >
            {ministry}
          </Link>
        ))}
      </div>
      <div className="filterRow">
        <span className="filterLabel">정렬</span>
        {sorts.map((sort) => (
          <Link
            key={sort.value}
            className={
              current.sort === sort.value || (!current.sort && sort.value === "relevance")
                ? "chip active"
                : "chip"
            }
            href={buildHref("sort", sort.value)}
          >
            {sort.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
