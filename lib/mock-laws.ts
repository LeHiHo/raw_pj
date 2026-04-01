import { LawDetail, LawSummary } from "@/lib/types";

export const MOCK_LAWS: LawSummary[] = [
  {
    id: "law-air-001",
    mst: "100001",
    title: "대기환경보전법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-02-06",
    effectiveDate: "2024-08-07",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%EB%8C%80%EA%B8%B0%ED%99%98%EA%B2%BD%EB%B3%B4%EC%A0%84%EB%B2%95",
    topicSlugs: ["air", "permit", "inspection"],
    summary: "대기오염물질 배출시설과 사업장 관리 기준을 다루는 핵심 법령입니다.",
  },
  {
    id: "law-water-001",
    mst: "100002",
    title: "물환경보전법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-03-19",
    effectiveDate: "2024-09-20",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%EB%AC%BC%ED%99%98%EA%B2%BD%EB%B3%B4%EC%A0%84%EB%B2%95",
    topicSlugs: ["water", "permit", "inspection"],
    summary: "수질오염 방지와 공공수역 보전을 위한 기준을 담고 있습니다.",
  },
  {
    id: "law-waste-001",
    mst: "100003",
    title: "폐기물관리법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2025-01-21",
    effectiveDate: "2025-07-22",
    status: "시행예정",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%ED%8F%90%EA%B8%B0%EB%AC%BC%EA%B4%80%EB%A6%AC%EB%B2%95",
    topicSlugs: ["waste", "permit", "inspection"],
    summary: "폐기물의 배출, 수집운반, 처리, 재활용 기준을 확인할 수 있습니다.",
  },
  {
    id: "law-chem-001",
    mst: "100004",
    title: "화학물질관리법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-10-22",
    effectiveDate: "2025-04-23",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%ED%99%94%ED%95%99%EB%AC%BC%EC%A7%88%EA%B4%80%EB%A6%AC%EB%B2%95",
    topicSlugs: ["chemicals", "inspection", "permit"],
    summary: "유해화학물질 취급시설과 사고 대응 의무를 다루는 법령입니다.",
  },
  {
    id: "law-chem-002",
    mst: "100005",
    title: "화학물질의 등록 및 평가 등에 관한 법률",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-12-03",
    effectiveDate: "2025-06-04",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%ED%99%94%ED%95%99%EB%AC%BC%EC%A7%88%EC%9D%98%20%EB%93%B1%EB%A1%9D%20%EB%B0%8F%20%ED%8F%89%EA%B0%80%20%EB%93%B1%EC%97%90%20%EA%B4%80%ED%95%9C%20%EB%B2%95%EB%A5%A0",
    topicSlugs: ["chemicals"],
    summary: "화학물질 등록, 평가, 위해성 정보 제출 의무를 확인할 수 있습니다.",
  },
  {
    id: "law-soil-001",
    mst: "100006",
    title: "토양환경보전법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-07-09",
    effectiveDate: "2025-01-10",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%ED%86%A0%EC%96%91%ED%99%98%EA%B2%BD%EB%B3%B4%EC%A0%84%EB%B2%95",
    topicSlugs: ["soil", "inspection"],
    summary: "토양오염 우려 기준과 오염토양 정화 절차를 규정합니다.",
  },
  {
    id: "law-noise-001",
    mst: "100007",
    title: "소음ㆍ진동관리법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2023-11-28",
    effectiveDate: "2024-05-29",
    status: "현행",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%EC%86%8C%EC%9D%8C%20%EC%A7%84%EB%8F%99%EA%B4%80%EB%A6%AC%EB%B2%95",
    topicSlugs: ["noise", "inspection"],
    summary: "사업장과 생활환경에서 발생하는 소음과 진동 관리 기준을 다룹니다.",
  },
  {
    id: "law-basic-001",
    mst: "100008",
    title: "환경정책기본법",
    ministry: "환경부",
    category: "법률",
    promulgationDate: "2024-01-09",
    effectiveDate: "2024-07-10",
    status: "연혁",
    sourceLink: "https://www.law.go.kr/lsSc.do?query=%ED%99%98%EA%B2%BD%EC%A0%95%EC%B1%85%EA%B8%B0%EB%B3%B8%EB%B2%95",
    topicSlugs: ["air", "water", "waste", "chemicals", "soil", "noise"],
    summary: "환경정책의 기본 원칙과 국가, 사업자의 책무를 제시합니다.",
  },
];

export function getMockLawDetail(id: string): LawDetail | undefined {
  const item = MOCK_LAWS.find((law) => law.id === id);

  if (!item) {
    return undefined;
  }

  return {
    ...item,
    officialTitle: item.title,
    contactAgency: item.ministry,
    aiSummaryPending: true,
    relatedLaws: MOCK_LAWS.filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.topicSlugs.some((topic) => item.topicSlugs.includes(topic)),
    ).slice(0, 3),
  };
}
