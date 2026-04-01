import { LawStatus } from "@/lib/types";

export function formatDate(value?: string) {
  if (!value) {
    return "-";
  }

  const normalized = value.replace(/\./g, "-");
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function statusTone(status: LawStatus) {
  switch (status) {
    case "현행":
      return "statusCurrent";
    case "시행예정":
      return "statusUpcoming";
    case "연혁":
      return "statusHistory";
    default:
      return "statusCurrent";
  }
}

export function compactText(value?: string) {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}
