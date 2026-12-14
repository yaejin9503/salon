import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Edit3, Plus, Cake, Star } from "lucide-react";
import PageHeader from "@/src/components/PageHeader";
import { createClient } from "@/src/libs/supabase/server";
import {
  formatDateKo,
  formatPhone,
  formatWon,
  daysSince,
} from "@/src/libs/format";
import type { Customer, Visit } from "@/src/types/db";
import VisitList from "./VisitList";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: customer }, { data: visits }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).single(),
    supabase
      .from("visits")
      .select("*")
      .eq("customer_id", id)
      .order("visit_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  if (!customer) return notFound();

  const c = customer as Customer;
  const vs = (visits ?? []) as Visit[];
  const since = daysSince(c.last_visit_date);

  return (
    <main>
      <PageHeader
        title={c.name}
        back="/customers"
        right={
          <Link
            href={`/customers/${id}/edit`}
            className="p-2 text-muted"
            aria-label="편집"
          >
            <Edit3 size={22} />
          </Link>
        }
      />

      {/* 프로필 */}
      <section className="px-5 pt-4 pb-5">
        <div className="flex items-start gap-4">
          <Avatar name={c.name} photoUrl={c.photo_url} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{c.name}</h2>
              {c.is_favorite && (
                <Star size={20} className="text-primary fill-primary" />
              )}
            </div>
            {c.phone && (
              <a
                href={`tel:${c.phone}`}
                className="inline-flex items-center gap-1 text-primary font-medium mt-1"
              >
                <Phone size={16} />
                {formatPhone(c.phone)}
              </a>
            )}
            {c.birth_date && (
              <p className="text-sm text-muted mt-0.5 inline-flex items-center gap-1">
                <Cake size={14} />
                {formatDateKo(c.birth_date)}
              </p>
            )}
          </div>
        </div>

        {/* 요약 */}
        <div className="grid grid-cols-3 gap-2 mt-5">
          <StatBox label="누적 방문" value={`${c.visit_count}회`} />
          <StatBox
            label="마지막 방문"
            value={
              since === null
                ? "-"
                : since === 0
                  ? "오늘"
                  : since < 30
                    ? `${since}일 전`
                    : `${Math.floor(since / 30)}달 전`
            }
            highlight={since !== null && since >= 60}
          />
          <StatBox label="누적 매출" value={formatWon(c.total_spent)} />
        </div>
      </section>

      {/* 메모 */}
      {(c.hair_memo || c.personal_notes) && (
        <section className="px-5 mb-5 space-y-3">
          {c.hair_memo && (
            <MemoCard title="모발 메모" body={c.hair_memo} tone="hair" />
          )}
          {c.personal_notes && (
            <MemoCard
              title="대화 메모"
              body={c.personal_notes}
              tone="personal"
            />
          )}
        </section>
      )}

      {/* 다녀감 기록 버튼 */}
      <div className="px-5 mb-5">
        <Link
          href={`/customers/${id}/visits/new`}
          className="flex items-center justify-center gap-2 w-full h-16 rounded-2xl bg-primary text-white text-lg font-bold active:scale-[0.99] transition"
        >
          <Plus size={24} />
          오늘 다녀감 기록
        </Link>
      </div>

      {/* 스타일 히스토리 */}
      <section className="px-5 pb-6">
        <h3 className="text-xl font-bold mb-3">스타일 히스토리</h3>
        <VisitList visits={vs} />
      </section>
    </main>
  );
}

function Avatar({
  name,
  photoUrl,
}: {
  name: string;
  photoUrl: string | null;
}) {
  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={photoUrl}
        alt={name}
        className="w-20 h-20 rounded-full object-cover bg-border"
      />
    );
  }
  return (
    <div className="w-20 h-20 rounded-full bg-primary-soft text-primary flex items-center justify-center text-2xl font-bold">
      {name.slice(0, 1)}
    </div>
  );
}

function StatBox({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl bg-card border border-border p-3 text-center">
      <p className="text-xs text-muted">{label}</p>
      <p
        className={`text-base font-bold mt-0.5 tabular ${highlight ? "text-primary" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function MemoCard({
  title,
  body,
  tone,
}: {
  title: string;
  body: string;
  tone: "hair" | "personal";
}) {
  const bg = tone === "hair" ? "bg-amber-50" : "bg-sky-50";
  const border = tone === "hair" ? "border-amber-200" : "border-sky-200";
  return (
    <div className={`rounded-2xl ${bg} ${border} border p-4`}>
      <p className="text-sm font-semibold text-muted mb-1">{title}</p>
      <p className="whitespace-pre-wrap text-base leading-relaxed">{body}</p>
    </div>
  );
}
