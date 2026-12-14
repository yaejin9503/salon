import Link from "next/link";
import { createClient } from "@/src/libs/supabase/server";
import { formatWon, todayKo, toDateInputValue } from "@/src/libs/format";
import { Cake, Plus, Phone } from "lucide-react";
import type { Appointment, Customer } from "@/src/types/db";
import LogoutButton from "@/src/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const today = toDateInputValue();
  const todayStart = `${today}T00:00:00`;
  const tomorrow = toDateInputValue(new Date(Date.now() + 86_400_000));
  const tomorrowStart = `${tomorrow}T00:00:00`;

  // 오늘 예약
  const { data: appointments } = await supabase
    .from("appointments")
    .select("*")
    .gte("appointment_at", todayStart)
    .lt("appointment_at", tomorrowStart)
    .order("appointment_at", { ascending: true });

  // 오늘 매출 (방문 기록 기준)
  const { data: todayVisits } = await supabase
    .from("visits")
    .select("price")
    .eq("visit_date", today);
  const todayRevenue =
    todayVisits?.reduce((sum, v) => sum + (v.price ?? 0), 0) ?? 0;

  // 이번 주 생일 손님
  const birthdayCustomers = await getBirthdayCustomersThisWeek();

  const hasAny =
    (appointments?.length ?? 0) > 0 || birthdayCustomers.length > 0;

  return (
    <main>
      <header className="px-5 pt-6 pb-4 flex items-end justify-between">
        <div>
          <p className="text-muted">{todayKo()}</p>
          <h1 className="text-3xl font-bold mt-1">블레이드</h1>
        </div>
        <LogoutButton />
      </header>

      {/* 오늘 매출 요약 */}
      <section className="mx-5 mb-5 rounded-2xl bg-primary text-white p-5">
        <p className="text-sm opacity-80">오늘 매출</p>
        <p className="text-4xl font-bold mt-1 tabular">
          {formatWon(todayRevenue)}
        </p>
        <p className="text-sm opacity-80 mt-2">
          손님 {todayVisits?.length ?? 0}명 다녀감
        </p>
      </section>

      {/* 오늘 예약 */}
      <section className="px-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">오늘 예약</h2>
          <Link
            href="/appointments/new"
            className="text-primary font-semibold flex items-center gap-1"
          >
            <Plus size={20} /> 예약 추가
          </Link>
        </div>

        {appointments && appointments.length > 0 ? (
          <ul className="space-y-2">
            {appointments.map((a: Appointment) => (
              <AppointmentCard key={a.id} appointment={a} />
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-border py-8 text-center text-muted">
            오늘 예약이 없어요
          </div>
        )}
      </section>

      {/* 이번 주 생일 */}
      {birthdayCustomers.length > 0 && (
        <section className="px-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Cake size={22} className="text-primary" />
            <h2 className="text-xl font-bold">이번 주 생일</h2>
          </div>
          <ul className="space-y-2">
            {birthdayCustomers.map((c) => (
              <BirthdayCard key={c.id} customer={c} />
            ))}
          </ul>
        </section>
      )}

      {/* 빠른 액션 */}
      <section className="px-5 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/customers/new"
            className="rounded-2xl bg-card border border-border p-5 text-center font-semibold shadow-sm active:scale-95 transition"
          >
            <div className="text-2xl mb-1">👤</div>
            신규 손님 등록
          </Link>
          <Link
            href="/customers"
            className="rounded-2xl bg-card border border-border p-5 text-center font-semibold shadow-sm active:scale-95 transition"
          >
            <div className="text-2xl mb-1">✂️</div>
            오늘 다녀감 기록
          </Link>
        </div>
      </section>

      {!hasAny && (
        <p className="text-center text-muted text-sm px-5 mt-10">
          아직 등록된 정보가 없어요. 손님부터 등록해보세요.
        </p>
      )}
    </main>
  );
}

function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const time = new Date(appointment.appointment_at).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const name = appointment.customer_name ?? "이름 없음";
  const services = appointment.services.join(" · ");
  const href = appointment.customer_id
    ? `/customers/${appointment.customer_id}`
    : `/appointments/${appointment.id}`;

  return (
    <Link
      href={href}
      className="block rounded-2xl bg-card border border-border p-4 active:scale-[0.99] transition"
    >
      <div className="flex items-center gap-4">
        <div className="w-16 flex flex-col items-center">
          <span className="text-2xl font-bold tabular">{time}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-semibold">{name}</p>
          {services && (
            <p className="text-muted text-sm truncate">{services}</p>
          )}
        </div>
        {appointment.customer_phone && (
          <a
            href={`tel:${appointment.customer_phone}`}
            onClick={(e) => e.stopPropagation()}
            className="p-2 text-primary"
            aria-label="전화 걸기"
          >
            <Phone size={22} />
          </a>
        )}
      </div>
    </Link>
  );
}

function BirthdayCard({ customer }: { customer: Customer }) {
  return (
    <Link
      href={`/customers/${customer.id}`}
      className="flex items-center justify-between rounded-2xl bg-primary-soft border border-primary/20 p-4"
    >
      <div>
        <p className="text-lg font-semibold">{customer.name}</p>
        <p className="text-sm text-muted">
          {customer.birth_date
            ? `${new Date(customer.birth_date).getMonth() + 1}월 ${new Date(customer.birth_date).getDate()}일`
            : ""}
        </p>
      </div>
      <span className="text-primary font-semibold">축하 보내기 →</span>
    </Link>
  );
}

async function getBirthdayCustomersThisWeek(): Promise<Customer[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .not("birth_date", "is", null);
  if (!data) return [];

  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 86_400_000);

  return (data as Customer[]).filter((c) => {
    if (!c.birth_date) return false;
    const b = new Date(c.birth_date);
    const thisYear = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    return thisYear >= now && thisYear <= weekEnd;
  });
}
