import { FilterBar } from "@/components/filter-bar";
import { LawCard } from "@/components/law-card";
import { SearchBar } from "@/components/search-bar";
import { getTopicLaws, searchLaws } from "@/lib/law-api";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    topic?: string;
    status?: string;
    ministry?: string;
    sort?: "relevance" | "effectiveDate";
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;

  const searchResult = params.topic && !params.q
    ? await getTopicLaws(params.topic)
    : await searchLaws({
        query: params.q,
        topic: params.topic,
        ministry: params.ministry,
        status: params.status as "현행" | "시행예정" | "연혁" | "전체" | undefined,
        sort: params.sort,
      });

  const items = searchResult.items;

  return (
    <div className="stackLg">
      <section className="pageHero">
        <div>
          <span className="eyebrow">법령 검색</span>
          <h1>{params.topic ? "주제 기반 환경법 탐색" : "키워드로 환경법 찾기"}</h1>
          <p>
            법령명, 환경 키워드, 소관부처를 기준으로 빠르게 좁혀보세요. 검색 결과는 상세 메타를
            중심으로 읽기 쉽게 정리합니다.
          </p>
        </div>
        <SearchBar compact initialQuery={params.q ?? ""} />
      </section>

      {searchResult.warning ? <div className="banner">{searchResult.warning}</div> : null}

      <FilterBar current={params} items={items} />

      <section className="resultsHeader">
        <div>
          <strong>{searchResult.total}</strong>
          <span>개의 결과</span>
        </div>
        <p>
          {params.topic
            ? "선택한 환경 주제와 연결된 법령을 우선 정리했습니다."
            : "관련도 순으로 먼저 보여주고, 최신 시행일 기준 정렬도 지원합니다."}
        </p>
      </section>

      {items.length > 0 ? (
        <div className="cardGrid">
          {items.map((law) => (
            <LawCard key={law.id} law={law} />
          ))}
        </div>
      ) : (
        <section className="emptyState">
          <h2>조건에 맞는 법령을 찾지 못했습니다.</h2>
          <p>검색어를 조금 넓히거나, 주제 탐색으로 다시 들어가 보세요.</p>
        </section>
      )}
    </div>
  );
}
