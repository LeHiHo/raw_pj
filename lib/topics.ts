import { Topic } from "@/lib/types";

export const ENVIRONMENT_TOPICS: Topic[] = [
  {
    slug: "air",
    title: "대기",
    description: "배출시설, 대기오염물질, 사업장 관리 기준을 빠르게 확인합니다.",
    keywords: ["대기", "대기환경", "배출시설", "대기오염"],
    accent: "sunrise",
  },
  {
    slug: "water",
    title: "수질",
    description: "방류수, 수질오염, 수생태 보전 관련 법령을 묶어 탐색합니다.",
    keywords: ["수질", "물환경", "방류수", "수생태"],
    accent: "ocean",
  },
  {
    slug: "waste",
    title: "폐기물",
    description: "배출, 수집운반, 처리, 재활용 관련 실무 법령을 모았습니다.",
    keywords: ["폐기물", "재활용", "순환", "처리"],
    accent: "leaf",
  },
  {
    slug: "chemicals",
    title: "화학물질",
    description: "화평법, 화관법, 유해화학물질 관리 흐름을 중심으로 봅니다.",
    keywords: ["화학물질", "유해화학물질", "화평법", "화관법"],
    accent: "ember",
  },
  {
    slug: "soil",
    title: "토양",
    description: "토양오염 조사와 정화, 사업장 책임 범위를 확인합니다.",
    keywords: ["토양", "토양오염", "정화", "조사"],
    accent: "clay",
  },
  {
    slug: "noise",
    title: "소음/진동",
    description: "사업장과 공사장 소음, 진동 규제를 한 번에 확인합니다.",
    keywords: ["소음", "진동", "공사장", "규제"],
    accent: "dusk",
  },
  {
    slug: "permit",
    title: "사업장 인허가",
    description: "인허가, 신고, 변경허가와 운영 기준을 업무 흐름으로 연결합니다.",
    keywords: ["인허가", "신고", "변경허가", "사업장"],
    accent: "mint",
  },
  {
    slug: "inspection",
    title: "점검/행정처분",
    description: "지도점검, 개선명령, 과징금, 처분 기준을 빠르게 찾습니다.",
    keywords: ["점검", "행정처분", "개선명령", "과징금"],
    accent: "berry",
  },
];
