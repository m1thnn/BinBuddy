import type { Report, ReportStatus } from "@shared/binbuddy";

export const statusSteps: ReportStatus[] = ["Submitted", "Under Review", "Cleaning in Progress", "Resolved"];

export function formatReportDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function statusTone(status: ReportStatus) {
  if (status === "Resolved") return "success";
  if (status === "Cleaning in Progress") return "progress";
  if (status === "Under Review") return "warning";
  return "neutral";
}

export function reportSort(reports: Report[]) {
  return [...reports].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}
