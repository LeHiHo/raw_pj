import Link from "next/link";

import { LawSummary } from "@/lib/types";
import { formatDate, statusTone } from "@/lib/utils";

export function LawCard({ law }: { law: LawSummary }) {
  return (
    <article className="lawCard">
      <div className="lawCardTop">
        <span className={`statusPill ${statusTone(law.status)}`}>{law.status}</span>
        <span className="lawMetaText">{law.category ?? "법령"}</span>
      </div>
      <h3>
        <Link href={`/laws/${encodeURIComponent(law.id)}`}>{law.title}</Link>
      </h3>
      <p>{law.summary ?? "핵심 메타 중심으로 빠르게 훑어볼 수 있습니다."}</p>
      <dl className="lawMetaList">
        <div>
          <dt>소관부처</dt>
          <dd>{law.ministry ?? "-"}</dd>
        </div>
        <div>
          <dt>시행일</dt>
          <dd>{formatDate(law.effectiveDate)}</dd>
        </div>
        <div>
          <dt>공포일</dt>
          <dd>{formatDate(law.promulgationDate)}</dd>
        </div>
      </dl>
    </article>
  );
}
