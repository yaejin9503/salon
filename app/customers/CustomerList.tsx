"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Star } from "lucide-react";
import type { Customer } from "@/src/types/db";
import { formatPhone, daysSince } from "@/src/libs/format";

export default function CustomerList({
  initialCustomers,
}: {
  initialCustomers: Customer[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return initialCustomers;
    const digits = q.replace(/\D/g, "");
    return initialCustomers.filter((c) => {
      if (c.name.includes(q)) return true;
      if (digits && c.phone) {
        const cd = c.phone.replace(/\D/g, "");
        if (cd.endsWith(digits) || cd.includes(digits)) return true;
      }
      return false;
    });
  }, [query, initialCustomers]);

  return (
    <>
      <div className="px-5 pt-3 pb-4 sticky top-16 bg-background z-[5]">
        <div className="relative">
          <Search
            size={22}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이름 또는 전화번호 뒷자리"
            className="w-full h-14 pl-12 pr-4 rounded-2xl bg-card border border-border text-lg outline-none focus:border-primary"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-20 text-center">
          <p className="text-muted mb-4">
            {query ? "검색 결과가 없어요" : "등록된 손님이 아직 없어요"}
          </p>
          {!query && (
            <Link
              href="/customers/new"
              className="inline-block px-6 py-3 rounded-full bg-primary text-white font-semibold"
            >
              첫 손님 등록하기
            </Link>
          )}
        </div>
      ) : (
        <ul className="px-5 space-y-2 pb-6">
          {filtered.map((c) => (
            <li key={c.id}>
              <CustomerRow customer={c} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function CustomerRow({ customer }: { customer: Customer }) {
  const since = daysSince(customer.last_visit_date);
  const lastVisit =
    since === null
      ? "방문 기록 없음"
      : since === 0
        ? "오늘 방문"
        : since < 30
          ? `${since}일 전`
          : since < 60
            ? "한 달 전"
            : since < 365
              ? `${Math.floor(since / 30)}달 전`
              : `${Math.floor(since / 365)}년 전`;

  return (
    <Link
      href={`/customers/${customer.id}`}
      className="flex items-center gap-4 rounded-2xl bg-card border border-border p-4 active:scale-[0.99] transition"
    >
      <Avatar name={customer.name} photoUrl={customer.photo_url} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-lg font-semibold truncate">{customer.name}</p>
          {customer.is_favorite && (
            <Star size={16} className="text-primary fill-primary" />
          )}
        </div>
        <p className="text-sm text-muted truncate">
          {formatPhone(customer.phone) || "번호 없음"}
        </p>
      </div>
      <div className="text-right">
        <p
          className={`text-sm font-medium ${since !== null && since >= 60 ? "text-primary" : "text-muted"}`}
        >
          {lastVisit}
        </p>
        <p className="text-xs text-muted tabular">
          {customer.visit_count}회 방문
        </p>
      </div>
    </Link>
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
        className="w-14 h-14 rounded-full object-cover bg-border"
      />
    );
  }
  return (
    <div className="w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center text-lg font-bold">
      {name.slice(0, 1)}
    </div>
  );
}
