import {
  FLAG_URL,
  INITIAL_EVENTS,
  VISITOR_CHANGES,
  VISITOR_COUNTRIES,
  VISITOR_SOURCES,
} from "@/lib/constants/realtime-visitors";
import type { VisitorChange } from "@/lib/types/realtime-visitors";

function sumChanges(changes: readonly VisitorChange[]): number {
  return changes.reduce((total, { change }) => total + change, 0);
}

function byVisitors(a: { visitors: number }, b: { visitors: number }): number {
  return b.visitors - a.visitors;
}

export function getVisitorSnapshot(updates: number) {
  const played = VISITOR_CHANGES.slice(0, updates % VISITOR_CHANGES.length);
  const countries = VISITOR_COUNTRIES.map((country) => ({
    ...country,
    visitors: country.visitors + sumChanges(played.filter(({ code }) => code === country.code)),
  })).sort(byVisitors);
  const sources = VISITOR_SOURCES.map((item) => ({
    ...item,
    visitors: item.visitors + sumChanges(played.filter(({ source }) => source === item.name)),
  })).sort(byVisitors);
  const visitorCount = countries.reduce((total, { visitors }) => total + visitors, 0);
  return { visitorCount, eventCount: INITIAL_EVENTS + updates, countries, sources };
}

export function getFlagUrl({ code, shape }: { code: string; shape: "1x1" | "4x3" }): string {
  return `${FLAG_URL}/${shape}/${code.toLowerCase()}.svg`;
}
