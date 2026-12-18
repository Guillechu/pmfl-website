const projectId = "prj_ccxKGsUt8sspbG2sSsdDfF7wZsXH";
const teamId = "team_jYPR4G7ZXfxnKBZOZN50iqM5";
const dataset = "https://api.vercel.com/v1/query/web-analytics/visits/";

export type Period = 7 | 30;
type Count = { pageviews: number; visitors: number };
type Row = Count & { key: string };

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

function countOf(value: unknown): Count | null {
  if (!value || typeof value !== "object") return null;
  const c = value as Partial<Count>;
  return isCount(c.pageviews) && isCount(c.visitors) ? { pageviews: c.pageviews, visitors: c.visitors } : null;
}

function rowsOf(raw: unknown, key: "timestamp" | "requestPath"): Row[] {
  return Array.isArray(raw) ? raw.flatMap((entry: unknown) => {
    const counts = countOf(entry);
    const label = entry && typeof entry === "object" ? (entry as Record<string, unknown>)[key] : undefined;
    return counts && typeof label === "string" && label ? [{ ...counts, key: label }] : [];
  }) : [];
}

export async function getPmflTraffic(days: Period) {
  const token = process.env.PMFL_ANALYTICS_READ_TOKEN;
  if (!token) return { status: "unconfigured" as const };
  const now = Date.now();
  const common = new URLSearchParams({
    projectId, teamId, until: new Date(now).toISOString(),
    since: new Date(now - days * 86_400_000).toISOString(),
  });
  async function query(path: "count" | "aggregate", by?: "day" | "requestPath") {
    const params = new URLSearchParams(common);
    if (by) params.set("by", by);
    if (by === "requestPath") params.set("limit", "8");
    const res = await fetch(dataset + path + "?" + params, {
      headers: { Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(6500),
      redirect: "error",
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Analytics unavailable");
    const body = (await res.json()) as { data?: unknown };
    return body.data;
  }
  try {
    const [raw, trend, pages] = await Promise.all([
      query("count"), query("aggregate", "day"), query("aggregate", "requestPath"),
    ]);
    const total = countOf(raw);
    if (!total) return { status: "unavailable" as const };
    return {
      status: "ok" as const, total,
      trend: rowsOf(trend, "timestamp").filter((row) => Number.isFinite(Date.parse(row.key)))
        .sort((a, b) => a.key.localeCompare(b.key)),
      pages: rowsOf(pages, "requestPath").sort((a, b) => b.pageviews - a.pageviews),
    };
  } catch {
    return { status: "unavailable" as const };
  }
}
