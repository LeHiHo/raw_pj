import Link from "next/link";

import { LawCard } from "@/components/law-card";
import { SearchBar } from "@/components/search-bar";
import { TopicCard } from "@/components/topic-card";
import { getFeaturedLaws, getRecentLawUpdates, getSearchWarning, getTopics } from "@/lib/law-api";

export default async function HomePage() {
  const [topics, featuredLaws, recentLaws] = await Promise.all([
    getTopics(),
    getFeaturedLaws(),
    getRecentLawUpdates(),
  ]);
  const warning = getSearchWarning();

  return (
    <div className="stackLg">
      <section className="heroPanel">
        <div className="heroCopy">
          <span className="eyebrow">환경법 MVP</span>
          <h1>환경 업무 흐름에서 바로 시작하는 법령 탐색</h1>
          <p>
            대기, 수질, 폐기물, 화학물질 같은 실무 주제에서 출발해 필요한 법령까지 빠르게
            이어집니다. 법률 데이터베이스보다 가볍고, 검색 엔진보다 맥락 있게 만들었습니다.
          </p>
          <SearchBar />
          <div className="heroStats">
            <div>
              <strong>8개</strong>
              <span>초기 환경 주제</span>
            </div>
            <div>
              <strong>3단계</strong>
              <span>주제 탐색, 검색, 상세</span>
            </div>
            <div>
              <strong>예정</strong>
              <span>AI 법령 요약 확장</span>
            </div>
          </div>
        </div>
        <div className="heroPanelSide">
          <div className="spotlightCard">
            <span className="eyebrow">업무별 바로가기</span>
            <h2>오늘 자주 하는 확인</h2>
            <div className="quickLinks">
              <Link href="/search?topic=chemicals">유해화학물질 관리</Link>
              <Link href="/search?topic=waste">폐기물 처리 기준</Link>
              <Link href="/search?topic=permit">사업장 인허가</Link>
              <Link href="/search?topic=inspection">점검/행정처분</Link>
            </div>
          </div>
        </div>
      </section>

      {warning ? <div className="banner">{warning}</div> : null}

      <section className="stackMd">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow">주제 탐색</span>
            <h2>환경 업무 기준으로 바로 들어가기</h2>
          </div>
        </div>
        <div className="topicGrid">
          {topics.map((topic) => (
            <TopicCard key={topic.slug} topic={topic} />
          ))}
        </div>
      </section>

      <section className="splitGrid">
        <div className="stackMd">
          <div className="sectionHeading">
            <div>
              <span className="eyebrow">자주 찾는 환경법</span>
              <h2>핵심 법령부터 빠르게 훑기</h2>
            </div>
          </div>
          <div className="cardGrid">
            {featuredLaws.map((law) => (
              <LawCard key={law.id} law={law} />
            ))}
          </div>
        </div>

        <div className="stackMd">
          <div className="sectionHeading">
            <div>
              <span className="eyebrow">최근 시행/개정</span>
              <h2>업데이트 체크가 필요한 법령</h2>
            </div>
          </div>
          <div className="listPanel">
            {recentLaws.map((law) => (
              <Link key={law.id} className="listRow" href={`/laws/${encodeURIComponent(law.id)}`}>
                <div>
                  <strong>{law.title}</strong>
                  <p>{law.ministry ?? "소관부처 정보 없음"}</p>
                </div>
                <span>{law.effectiveDate ?? "-"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
