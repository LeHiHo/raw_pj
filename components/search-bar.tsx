"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type SearchBarProps = {
  initialQuery?: string;
  compact?: boolean;
};

export function SearchBar({ initialQuery = "", compact = false }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("q", query.trim());
    }

    router.push(params.toString() ? `/search?${params.toString()}` : "/search");
  }

  return (
    <form className={compact ? "searchBar searchBarCompact" : "searchBar"} onSubmit={onSubmit}>
      <label className="srOnly" htmlFor="law-search-input">
        환경법 검색
      </label>
      <input
        id="law-search-input"
        className="searchInput"
        placeholder="예: 폐기물관리법, 유해화학물질, 배출시설"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button className="primaryButton" type="submit">
        검색
      </button>
    </form>
  );
}
