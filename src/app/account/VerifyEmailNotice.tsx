"use client";

import { useState, useTransition } from "react";
import { cancelEmailChange, resendVerification } from "@/lib/account/actions";

/** 이메일 인증 안내. change: 바꾸려는 새 이메일의 인증을 기다리는 중 */
export function VerifyEmailNotice({ email, change }: { email: string; change?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ sent: boolean; message: string }>();

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm">
      <p className="font-semibold text-amber-900">{change ? "새 이메일 인증이 필요합니다" : "이메일 인증이 필요합니다"}</p>
      <p className="mt-1 text-amber-900/80">
        {email} 로 보낸 메일의 링크를 눌러 {change ? "주세요. 인증하기 전까지는 기존 이메일이 유지됩니다." : "인증을 완료해 주세요."} 메일이 없다면 스팸함도 확인해 주세요.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(async () => setResult(await resendVerification()))}
        className="mt-3 h-10 rounded-xl border border-amber-300 bg-white px-4 font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
      >
        {pending ? "처리 중…" : "인증 메일 다시 받기"}
      </button>
      {change && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => cancelEmailChange())}
          className="ml-4 h-10 font-semibold text-amber-900 underline-offset-4 hover:underline disabled:opacity-60"
        >
          변경 취소
        </button>
      )}
      {result && (
        <p role="status" className={`mt-2 ${result.sent ? "text-amber-900" : "text-red-700"}`}>
          {result.message}
        </p>
      )}
    </div>
  );
}
