"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/libs/supabase/client";
import { SERVICE_PRESETS, type Customer } from "@/src/types/db";
import { toDateInputValue, formatPhone } from "@/src/libs/format";
import { Search } from "lucide-react";

type CustomerLite = Pick<Customer, "id" | "name" | "phone">;

export default function AppointmentForm({
  customers,
}: {
  customers: CustomerLite[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<CustomerLite | null>(null);
  const [query, setQuery] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  const [date, setDate] = useState(toDateInputValue());
  const [time, setTime] = useState("10:00");
  const [services, setServices] = useState<string[]>([]);
  const [memo, setMemo] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return customers.slice(0, 8);
    const digits = q.replace(/\D/g, "");
    return customers
      .filter((c) => {
        if (c.name.includes(q)) return true;
        if (digits && c.phone?.replace(/\D/g, "").endsWith(digits)) return true;
        return false;
      })
      .slice(0, 8);
  }, [query, customers]);

  function toggleService(s: string) {
    setServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = selected?.name ?? guestName.trim();
    if (!name) {
      setError("손님을 선택하거나 이름을 입력해주세요");
      return;
    }
    setSaving(true);
    setError(null);

    const appointment_at = new Date(`${date}T${time}:00`).toISOString();

    const supabase = createClient();
    const { error: err } = await supabase.from("appointments").insert({
      customer_id: selected?.id ?? null,
      customer_name: name,
      customer_phone: selected?.phone ?? guestPhone.trim() ?? null,
      appointment_at,
      services,
      memo: memo.trim() || null,
    });

    if (err) {
      setError(err.message);
      setSaving(false);
      return;
    }

    router.push("/appointments");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pt-4 pb-10 space-y-6">
      {/* 손님 선택 */}
      <div>
        <label className="block text-base font-semibold mb-2">손님</label>
        {selected ? (
          <div className="flex items-center justify-between rounded-xl bg-primary-soft border border-primary/30 p-3">
            <div>
              <p className="font-semibold">{selected.name}</p>
              {selected.phone && (
                <p className="text-sm text-muted">
                  {formatPhone(selected.phone)}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-primary font-semibold text-sm"
            >
              변경
            </button>
          </div>
        ) : (
          <>
            <div className="relative mb-2">
              <Search
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="이름 또는 전화번호 뒷자리"
                className="w-full h-12 pl-11 pr-3 rounded-xl bg-card border border-border outline-none focus:border-primary"
              />
            </div>
            {filtered.length > 0 && (
              <ul className="rounded-xl border border-border divide-y divide-border mb-2 overflow-hidden">
                {filtered.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="w-full text-left px-3 py-2.5 hover:bg-primary-soft"
                    >
                      <span className="font-semibold">{c.name}</span>
                      {c.phone && (
                        <span className="text-muted text-sm ml-2">
                          {formatPhone(c.phone)}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="text-sm text-muted">또는 비회원 예약:</div>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="이름"
                className="h-12 px-3 rounded-xl bg-card border border-border outline-none focus:border-primary"
              />
              <input
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="전화번호"
                inputMode="tel"
                className="h-12 px-3 rounded-xl bg-card border border-border outline-none focus:border-primary"
              />
            </div>
          </>
        )}
      </div>

      {/* 날짜/시간 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-base font-semibold mb-2">날짜</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-base font-semibold mb-2">시간</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            step={600}
            className="w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* 시술 */}
      <div>
        <label className="block text-base font-semibold mb-2">시술</label>
        <div className="grid grid-cols-3 gap-2">
          {SERVICE_PRESETS.map((s) => {
            const active = services.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleService(s)}
                className={`h-14 rounded-xl border-2 font-semibold ${
                  active
                    ? "bg-primary text-white border-primary"
                    : "bg-card border-border"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* 메모 */}
      <div>
        <label className="block text-base font-semibold mb-2">메모</label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={2}
          className="w-full px-4 py-3 rounded-xl bg-card border border-border outline-none focus:border-primary resize-none"
        />
      </div>

      {error && (
        <p className="text-primary text-sm bg-primary-soft p-3 rounded-xl">
          {error}
        </p>
      )}

      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-2xl bg-card border border-border text-lg font-semibold"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-[2] rounded-2xl bg-primary text-white text-lg font-semibold disabled:opacity-60"
        >
          {saving ? "저장 중..." : "예약 저장"}
        </button>
      </div>
    </form>
  );
}
