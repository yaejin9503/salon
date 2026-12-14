"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/src/libs/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해주세요");
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (err) {
      setError(translateAuthError(err.message));
      setLoading(false);
      return;
    }

    const next = searchParams.get("next") || "/";
    router.replace(next);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-base font-semibold mb-2">이메일</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="salon@example.com"
          autoComplete="email"
          className="w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary"
        />
      </div>

      <div>
        <label className="block text-base font-semibold mb-2">비밀번호</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className="w-full h-14 px-4 rounded-xl bg-card border border-border text-lg outline-none focus:border-primary"
        />
      </div>

      {error && (
        <p className="text-primary text-sm bg-primary-soft p-3 rounded-xl">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-14 rounded-2xl bg-primary text-white text-lg font-bold disabled:opacity-60"
      >
        {loading ? "로그인 중..." : "로그인"}
      </button>
    </form>
  );
}

function translateAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) {
    return "이메일 또는 비밀번호가 맞지 않아요";
  }
  if (/email not confirmed/i.test(message)) {
    return "이메일 인증이 완료되지 않았어요";
  }
  if (/too many requests/i.test(message)) {
    return "시도가 너무 많아요. 잠시 후 다시 시도해주세요";
  }
  return message;
}
