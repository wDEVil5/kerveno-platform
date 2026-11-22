import { LEAD_TABS } from "./status.ts";

export const PAGE_SIZE = 25;

type Params = Record<string, string | string[] | undefined>;
export type LeadFilters = { tab: string; q: string; page: number };

export function parseFilters(sp: Params): LeadFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const tab = one(sp.tab);
  return {
    tab: LEAD_TABS.some((t) => t.key === tab) ? tab : "todas",
    // quita los caracteres con significado en filtros PostgREST (, ( ) * %)
    q: one(sp.q).replace(/[,()%*\\]/g, " ").trim().slice(0, 100),
    page: Math.min(1000, Math.max(1, parseInt(one(sp.page), 10) || 1)),
  };
}
