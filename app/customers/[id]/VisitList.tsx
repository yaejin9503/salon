"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatDateKo, formatWon } from "@/src/libs/format";
import type { Visit } from "@/src/types/db";

export default function VisitList({ visits }: { visits: Visit[] }) {
  const [preview, setPreview] = useState<string | null>(null);

  if (visits.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-8 text-center text-muted">
        아직 방문 기록이 없어요
      </div>
    );
  }

  return (
    <>
      <ol className="relative border-l-2 border-border ml-3 space-y-5">
        {visits.map((v) => (
          <li key={v.id} className="pl-5 relative">
            <span className="absolute -left-[9px] top-2 w-4 h-4 rounded-full bg-primary border-4 border-background" />
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold">
                  {formatDateKo(v.visit_date)}
                </p>
                <p className="text-primary font-bold tabular">
                  {formatWon(v.price)}
                </p>
              </div>
              {v.services.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {v.services.map((s) => (
                    <span
                      key={s}
                      className="text-sm px-2.5 py-1 rounded-full bg-primary-soft text-primary font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {v.notes && (
                <p className="text-sm text-muted mt-2 whitespace-pre-wrap">
                  {v.notes}
                </p>
              )}
              {v.photo_urls.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {v.photo_urls.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPreview(url)}
                      className="flex-shrink-0 rounded-lg overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt=""
                        className="w-24 h-24 object-cover bg-border"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt=""
            className="max-w-full max-h-full object-contain"
          />
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center"
            aria-label="닫기"
          >
            <X size={28} />
          </button>
        </div>
      )}
    </>
  );
}
