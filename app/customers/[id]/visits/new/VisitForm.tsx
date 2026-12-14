"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, X, Loader2 } from "lucide-react";
import { createClient } from "@/src/libs/supabase/client";
import { SERVICE_PRESETS } from "@/src/types/db";
import { toDateInputValue } from "@/src/libs/format";
import { uploadVisitPhoto, deleteVisitPhoto } from "@/src/libs/upload";

const PRICE_PRESETS = [10000, 15000, 20000, 30000, 50000, 80000, 100000];

function formatPresetLabel(n: number): string {
  const man = Math.floor(n / 10000);
  const chun = Math.floor((n % 10000) / 1000);
  if (man === 0) return `${chun}천`;
  if (chun === 0) return `${man}만`;
  return `${man}만${chun}천`;
}

export default function VisitForm({ customerId }: { customerId: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [visitDate, setVisitDate] = useState(toDateInputValue());
  const [services, setServices] = useState<string[]>([]);
  const [price, setPrice] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function toggleService(s: string) {
    setServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  async function handlePhotoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    e.target.value = "";

    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadVisitPhoto(file, customerId);
        uploaded.push(url);
      }
      setPhotos((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "사진 업로드 실패");
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto(url: string) {
    setPhotos((prev) => prev.filter((p) => p !== url));
    deleteVisitPhoto(url).catch(() => {
      // 서버에서 지우기 실패해도 UI는 이미 업데이트됨 (고아 파일은 나중에 정리)
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (services.length === 0) {
      setError("시술을 하나 이상 선택해주세요");
      return;
    }
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const { error: err } = await supabase.from("visits").insert({
      customer_id: customerId,
      visit_date: visitDate,
      services,
      price: typeof price === "number" ? price : 0,
      notes: notes.trim() || null,
      photo_urls: photos,
    });

    if (err) {
      setError(err.message);
      setSaving(false);
      return;
    }

    router.push(`/customers/${customerId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pt-5 pb-10 space-y-6">
      {/* 날짜 */}
      <div>
        <label className="block text-base font-semibold mb-2">방문 날짜</label>
        <input
          type="date"
          value={visitDate}
          onChange={(e) => setVisitDate(e.target.value)}
          className="w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary"
        />
      </div>

      {/* 시술 (복수 선택) */}
      <div>
        <label className="block text-base font-semibold mb-2">
          시술 <span className="text-sm text-muted font-normal">(복수 선택)</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {SERVICE_PRESETS.map((s) => {
            const active = services.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleService(s)}
                className={`h-14 rounded-xl border-2 font-semibold transition ${
                  active
                    ? "bg-primary text-white border-primary"
                    : "bg-card border-border text-foreground"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* 금액 */}
      <div>
        <label className="block text-base font-semibold mb-2">금액</label>
        <div className="flex gap-2 mb-2">
          <input
            type="number"
            inputMode="numeric"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value === "" ? "" : Number(e.target.value))
            }
            placeholder="0"
            className="flex-1 h-14 px-4 rounded-xl bg-card border border-border text-xl text-right outline-none focus:border-primary tabular"
          />
          <span className="flex items-center text-lg font-semibold">원</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPrice((price === "" ? 0 : price) + p)}
              className="px-3 h-10 rounded-full bg-primary-soft text-primary font-semibold text-sm"
            >
              +{formatPresetLabel(p)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPrice("")}
            className="px-3 h-10 rounded-full bg-card border border-border text-muted font-medium text-sm"
          >
            지우기
          </button>
        </div>
      </div>

      {/* 사진 */}
      <div>
        <label className="block text-base font-semibold mb-2">
          시술 사진 <span className="text-sm text-muted font-normal">(선택)</span>
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          onChange={handlePhotoPick}
          className="hidden"
        />

        <div className="grid grid-cols-3 gap-2">
          {photos.map((url) => (
            <div key={url} className="relative aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="w-full h-full object-cover rounded-xl bg-border"
              />
              <button
                type="button"
                onClick={() => removePhoto(url)}
                className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-black/75 text-white flex items-center justify-center shadow"
                aria-label="사진 삭제"
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-xl border-2 border-dashed border-border bg-card flex flex-col items-center justify-center gap-1 text-muted disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                <span className="text-xs">업로드 중</span>
              </>
            ) : (
              <>
                <Camera size={28} />
                <span className="text-xs">사진 추가</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 메모 */}
      <div>
        <label className="block text-base font-semibold mb-2">
          메모 <span className="text-sm text-muted font-normal">(선택)</span>
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="시술 중 특이사항, 손님 반응 등"
          className="w-full px-4 py-3 rounded-xl bg-card border border-border text-base outline-none focus:border-primary resize-none"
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
          disabled={saving || uploading}
          className="flex-[2] rounded-2xl bg-primary text-white text-lg font-semibold disabled:opacity-60"
        >
          {saving ? "저장 중..." : uploading ? "사진 업로드 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
