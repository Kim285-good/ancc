"use client";

import { useState, useTransition } from "react";
import { resendVerification } from "@/lib/account/actions";

export function VerifyEmailNotice({ email }: { email: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ sent: boolean; message: string }>();

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm">
      <p className="font-semibold text-amber-900">이메일 인증이 필요합니다</p>
      <p className="mt-1 text-amber-900/80">
        {email} 로 보낸 메일의 링크를 눌러 인증을 완료해 주세요. 메일이 없다면 스팸함도 확인해 주세요.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(async () => setResult(await resendVerification()))}
        className="mt-3 h-10 rounded-xl border border-amber-300 bg-white px-4 font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
      >
        {pending ? "보내는 중…" : "인증 메일 다시 받기"}
      </button>
      {result && (
        <p role="status" className={`mt-2 ${result.sent ? "text-amber-900" : "text-red-700"}`}>
          {result.message}
        </p>
      )}
    </div>
  );
}
