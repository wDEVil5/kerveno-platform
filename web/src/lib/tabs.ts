export type TabDef = { key: string; label: string; statuses: readonly string[] | null };

export const tabByKey = (tabs: readonly TabDef[], key: string | null | undefined) =>
  tabs.find((t) => t.key === key) ?? tabs[0];

export const countInTab = (tab: TabDef, counts: Record<string, number>) =>
  tab.statuses
    ? tab.statuses.reduce((n, s) => n + (counts[s] ?? 0), 0)
    : Object.values(counts).reduce((a, b) => a + b, 0);

export function countByStatus(rows: { status: string }[]) {
  const out: Record<string, number> = {};
  for (const r of rows) out[r.status] = (out[r.status] ?? 0) + 1;
  return out;
}
