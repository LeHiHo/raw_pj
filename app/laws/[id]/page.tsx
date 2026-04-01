import Link from "next/link";
import { notFound } from "next/navigation";

import { LawCard } from "@/components/law-card";
import { getLawDetail } from "@/lib/law-api";
import { formatDate, statusTone } from "@/lib/utils";

type LawDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LawDetailPage({ params }: LawDetailPageProps) {
  const { id } = await params;
  const result = await getLawDetail(id);
  const law = result.item;

  if (!law) {
    notFound();
  }

  return (
    <div className="stackLg">
      {result.warning ? <div className="banner">{result.warning}</div> : null}

      <section className="detailHero">
        <div className="stackSm">
          <div className="detailEyebrowRow">
            <span className={`statusPill ${statusTone(law.status)}`}>{law.status}</span>
            <span className="lawMetaText">{law.category ?? "법령"}</span>
          </div>
          <h1>{law.title}</h1>
          <p>
            환경 실무자가 빠르게 판단할 수 있도록 핵심 메타만 먼저 보여주고, 원문은 국가법령정보센터로
            자연스럽게 이어집니다.
          </p>
        </div>
        <div className="detailActions">
          <a className="primaryButton" href={law.sourceLink} rel="noreferrer" target="_blank">
            국가법령정보센터에서 보기
          </a>
          <Link className="secondaryButton" href={`/search?topic=${law.topicSlugs[0] ?? "permit"}`}>
            같은 주제 더 보기
          </Link>
        </div>
      </section>

      <section className="detailGrid">
        <article className="detailPanel">
          <h2>핵심 정보</h2>
          <dl className="detailMetaGrid">
            <div>
              <dt>법령명</dt>
              <dd>{law.officialTitle ?? law.title}</dd>
            </div>
            <div>
              <dt>소관부처</dt>
              <dd>{law.ministry ?? "-"}</dd>
            </div>
            <div>
              <dt>법종 구분</dt>
              <dd>{law.category ?? "-"}</dd>
            </div>
            <div>
              <dt>공포일</dt>
              <dd>{formatDate(law.promulgationDate)}</dd>
            </div>
            <div>
              <dt>시행일</dt>
              <dd>{formatDate(law.effectiveDate)}</dd>
            </div>
            <div>
              <dt>현행 여부</dt>
              <dd>{law.status}</dd>
            </div>
          </dl>
        </article>

        <article className="detailPanel">
          <h2>요약 준비 영역</h2>
          <p className="summaryPlaceholder">
            {law.summary ??
              "AI 요약 기능 확장을 위해 이 영역을 비워두었습니다. 다음 단계에서 핵심 의무, 벌칙, 체크포인트를 요약할 수 있습니다."}
          </p>
          <div className="slotList">
            <div>AI 요약</div>
            <div>실무 체크포인트</div>
            <div>개정 이력 비교</div>
          </div>
        </article>
      </section>

      <section className="stackMd">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow">관련 법령</span>
            <h2>같은 주제에서 함께 보는 법</h2>
          </div>
        </div>
        <div className="cardGrid">
          {law.relatedLaws.map((related) => (
            <LawCard key={related.id} law={related} />
          ))}
        </div>
      </section>
    </div>
  );
}
