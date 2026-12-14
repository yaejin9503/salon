import Link from "next/link";
import { Plus, Phone } from "lucide-react";
import PageHeader from "@/src/components/PageHeader";
import { createClient } from "@/src/libs/supabase/server";
import { formatDateKo } from "@/src/libs/format";
import type { Appointment } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("appointments")
    .select("*")
    .gte("appointment_at", now)
    .order("appointment_at", { ascending: true })
    .limit(50);

  const appointments = (data ?? []) as Appointment[];

  // 날짜별 그룹
  const groups = new Map<string, Appointment[]>();
  for (const a of appointments) {
    const key = a.appointment_at.slice(0, 10);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(a);
  }

  return (
    <main>
      <PageHeader
        title="예약"
        right={
          <Link
            href="/appointments/new"
            className="flex items-center gap-1 text-primary font-semibold"
          >
            <Plus size={22} /> 추가
          </Link>
        }
      />

      {groups.size === 0 ? (
        <div className="px-5 py-20 text-center">
          <p className="text-muted mb-4">예정된 예약이 없어요</p>
          <Link
            href="/appointments/new"
            className="inline-block px-6 py-3 rounded-full bg-primary text-white font-semibold"
          >
            예약 추가
          </Link>
        </div>
      ) : (
        <div className="px-5 py-4 space-y-5">
          {[...groups.entries()].map(([date, list]) => (
            <section key={date}>
              <h2 className="text-base font-bold text-muted mb-2">
                {formatDateKo(date)}
              </h2>
              <ul className="space-y-2">
                {list.map((a) => {
                  const time = new Date(a.appointment_at).toLocaleTimeString(
                    "ko-KR",
                    { hour: "2-digit", minute: "2-digit", hour12: false }
                  );
                  const href = a.customer_id
                    ? `/customers/${a.customer_id}`
                    : "#";
                  return (
                    <li key={a.id}>
                      <Link
                        href={href}
                        className="flex items-center gap-4 rounded-2xl bg-card border border-border p-4"
                      >
                        <span className="text-2xl font-bold w-16 tabular">
                          {time}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-lg font-semibold">
                            {a.customer_name ?? "이름 없음"}
                          </p>
                          {a.services.length > 0 && (
                            <p className="text-sm text-muted">
                              {a.services.join(" · ")}
                            </p>
                          )}
                        </div>
                        {a.customer_phone && (
                          <a
                            href={`tel:${a.customer_phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 text-primary"
                          >
                            <Phone size={22} />
                          </a>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
