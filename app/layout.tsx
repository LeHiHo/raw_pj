import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";

export const metadata: Metadata = {
  title: "환경법 찾기",
  description: "환경 실무자가 필요한 법을 빠르게 찾는 친근한 환경법 탐색 서비스",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <div className="shellBackground" />
        <header className="siteHeader">
          <Link className="siteBrand" href="/">
            <span className="siteBrandBadge">ENV LAW</span>
            <span>
              <strong>환경법 찾기</strong>
              <small>환경 실무자를 위한 국가법령 탐색 시작점</small>
            </span>
          </Link>
          <nav className="siteNav">
            <Link href="/">홈</Link>
            <Link href="/search">검색</Link>
          </nav>
        </header>
        <main className="pageContainer">{children}</main>
      </body>
    </html>
  );
}
