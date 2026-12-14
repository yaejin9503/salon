"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/libs/supabase/client";
import type { Customer } from "@/src/types/db";

type Props = {
  mode: "create" | "edit";
  initial?: Customer;
};

export default function CustomerForm({ mode, initial }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [birth, setBirth] = useState(initial?.birth_date ?? "");
  const [gender, setGender] = useState<"F" | "M" | "">(initial?.gender ?? "");
  const [hairMemo, setHairMemo] = useState(initial?.hair_memo ?? "");
  const [personalNotes, setPersonalNotes] = useState(
    initial?.personal_notes ?? ""
  );
  const [isFavorite, setIsFavorite] = useState(initial?.is_favorite ?? false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("이름은 꼭 적어주세요");
      return;
    }
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const payload = {
      name: name.trim(),
      phone: phone.trim() || null,
      birth_date: birth || null,
      gender: gender || null,
      hair_memo: hairMemo.trim() || null,
      personal_notes: personalNotes.trim() || null,
      is_favorite: isFavorite,
    };

    if (mode === "create") {
      const { data, error: err } = await supabase
        .from("customers")
        .insert(payload)
        .select("id")
        .single();
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      router.push(`/customers/${data.id}`);
    } else {
      const { error: err } = await supabase
        .from("customers")
        .update(payload)
        .eq("id", initial!.id);
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      router.push(`/customers/${initial!.id}`);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-10 space-y-5">
      <Field label="이름" required>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 김영희"
          className={inputCls}
          autoFocus={mode === "create"}
        />
      </Field>

      <Field label="전화번호">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="010-1234-5678"
          inputMode="tel"
          className={inputCls}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="생일">
          <input
            type="date"
            value={birth}
            onChange={(e) => setBirth(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="성별">
          <div className="grid grid-cols-2 gap-2">
            <GenderBtn
              active={gender === "F"}
              onClick={() => setGender(gender === "F" ? "" : "F")}
              label="여"
            />
            <GenderBtn
              active={gender === "M"}
              onClick={() => setGender(gender === "M" ? "" : "M")}
              label="남"
            />
          </div>
        </Field>
      </div>

      <Field
        label="모발 메모"
        hint="예: 염색 자극 심함, 두피 민감, 파마 잘 안 나옴"
      >
        <textarea
          value={hairMemo}
          onChange={(e) => setHairMemo(e.target.value)}
          rows={3}
          className={textareaCls}
        />
      </Field>

      <Field
        label="대화 메모"
        hint="가족 이야기, 관심사 등 (단골 유지의 핵심)"
      >
        <textarea
          value={personalNotes}
          onChange={(e) => setPersonalNotes(e.target.value)}
          rows={3}
          className={textareaCls}
        />
      </Field>

      <label className="flex items-center gap-3 py-2 cursor-pointer">
        <input
          type="checkbox"
          checked={isFavorite}
          onChange={(e) => setIsFavorite(e.target.checked)}
          className="w-6 h-6 accent-rose-600"
        />
        <span className="text-lg">단골로 표시</span>
      </label>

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
          {saving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block mb-2">
        <span className="text-base font-semibold">
          {label}
          {required && <span className="text-primary ml-1">*</span>}
        </span>
        {hint && <p className="text-sm text-muted mt-0.5">{hint}</p>}
      </label>
      {children}
    </div>
  );
}

function GenderBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border text-lg font-semibold transition ${
        active
          ? "bg-primary text-white border-primary"
          : "bg-card border-border text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

const inputCls =
  "w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary";
const textareaCls =
  "w-full px-4 py-3 rounded-xl bg-card border border-border text-base outline-none focus:border-primary resize-none";
