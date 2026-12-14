import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">✂️</div>
          <h1 className="text-3xl font-bold">블레이드</h1>
          <p className="text-muted mt-2">로그인 후 이용해주세요</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
