import PageHeader from "@/src/components/PageHeader";
import { createClient } from "@/src/libs/supabase/server";
import { formatWon, toDateInputValue } from "@/src/libs/format";
import type { Visit } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const supabase = await createClient();

  const today = new Date();
  const todayStr = toDateInputValue(today);

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);
  const weekStartStr = toDateInputValue(weekStart);

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthStartStr = toDateInputValue(monthStart);

  const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

  const { data: monthData } = await supabase
    .from("visits")
    .select("*")
    .gte("visit_date", toDateInputValue(prevMonthStart))
    .lte("visit_date", todayStr);

  const visits = (monthData ?? []) as Visit[];

  const sumBetween = (from: string, to: string) =>
    visits
      .filter((v) => v.visit_date >= from && v.visit_date <= to)
      .reduce((s, v) => s + (v.price ?? 0), 0);

  const countBetween = (from: string, to: string) =>
    visits.filter((v) => v.visit_date >= from && v.visit_date <= to).length;

  const todayRev = sumBetween(todayStr, todayStr);
  const weekRev = sumBetween(weekStartStr, todayStr);
  const monthRev = sumBetween(monthStartStr, todayStr);
  const prevMonthRev = sumBetween(
    toDateInputValue(prevMonthStart),
    toDateInputValue(prevMonthEnd)
  );
  const diffPct =
    prevMonthRev > 0
      ? Math.round(((monthRev - prevMonthRev) / prevMonthRev) * 100)
      : null;

  // 시술별 집계 (이번 달)
  const serviceCounts = new Map<string, number>();
  for (const v of visits) {
    if (v.visit_date < monthStartStr) continue;
    for (const s of v.services) {
      serviceCounts.set(s, (serviceCounts.get(s) ?? 0) + 1);
    }
  }
  const topServices = [...serviceCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <main>
      <PageHeader title="매출" />

      <section className="px-5 pt-4 space-y-3">
        <BigCard label="오늘" value={todayRev} count={countBetween(todayStr, todayStr)} />
        <BigCard
          label="이번 주 (7일)"
          value={weekRev}
          count={countBetween(weekStartStr, todayStr)}
        />
        <BigCard
          label="이번 달"
          value={monthRev}
          count={countBetween(monthStartStr, todayStr)}
          diff={diffPct}
        />
      </section>

      {topServices.length > 0 && (
        <section className="px-5 mt-6">
          <h2 className="text-lg font-bold mb-3">이번 달 많이 한 시술</h2>
          <ul className="space-y-2">
            {topServices.map(([name, count]) => {
              const max = topServices[0][1];
              const pct = Math.round((count / max) * 100);
              return (
                <li
                  key={name}
                  className="rounded-xl bg-card border border-border p-3"
                >
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold">{name}</span>
                    <span className="text-muted tabular">{count}회</span>
                  </div>
                  <div className="h-2 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}

function BigCard({
  label,
  value,
  count,
  diff,
}: {
  label: string;
  value: number;
  count: number;
  diff?: number | null;
}) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5">
      <p className="text-sm text-muted">{label}</p>
      <div className="flex items-baseline justify-between mt-1">
        <p className="text-3xl font-bold tabular">{formatWon(value)}</p>
        {diff !== undefined && diff !== null && (
          <span
            className={`text-sm font-semibold ${diff >= 0 ? "text-emerald-600" : "text-primary"}`}
          >
            지난달 대비 {diff >= 0 ? "↑" : "↓"} {Math.abs(diff)}%
          </span>
        )}
      </div>
      <p className="text-sm text-muted mt-1">손님 {count}명</p>
    </div>
  );
}
