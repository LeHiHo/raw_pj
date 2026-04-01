import Link from "next/link";

import { Topic } from "@/lib/types";

export function TopicCard({ topic }: { topic: Topic }) {
  return (
    <Link className={`topicCard topic-${topic.accent}`} href={`/search?topic=${topic.slug}`}>
      <div className="topicEyebrow">업무 주제</div>
      <h3>{topic.title}</h3>
      <p>{topic.description}</p>
      <div className="topicKeywords">
        {topic.keywords.slice(0, 3).map((keyword) => (
          <span key={keyword}>{keyword}</span>
        ))}
      </div>
    </Link>
  );
}
