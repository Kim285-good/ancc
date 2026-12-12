"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { login } from "@/lib/auth/actions";

/** 소셜 로그인 실패 시 /login?error=... 로 돌아올 때 보여줄 문구 */
const errorMessages: Record<string, string> = {
  EmailInUse:
    "이 이메일로 이미 가입된 계정이 있습니다. 이메일과 비밀번호로 로그인한 뒤 마이페이지에서 소셜 계정을 연결할 수 있습니다.",
  NoDatabase: "회원 기능을 사용하려면 데이터베이스 연결이 필요합니다. 관리자에게 문의해 주세요.",
  AccessDenied: "로그인이 취소되었거나 허용되지 않았습니다.",
  Configuration: "로그인 설정에 문제가 있습니다. 관리자에게 문의해 주세요.",
};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const params = useSearchParams();
  const urlError = params.get("error");
  const next = params.get("next") ?? "";
  const message = state?.message ?? (urlError ? (errorMessages[urlError] ?? "로그인 중 문제가 발생했습니다.") : undefined);

  return (
    <form action={action} className="space-y-5" noValidate>
      {params.get("reset") === "1" && !message && (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
          비밀번호를 변경했습니다. 새 비밀번호로 로그인해 주세요.
        </p>
      )}
      <FormMessage>{message}</FormMessage>
      <input type="hidden" name="next" value={next} />
      <Field label="이메일" name="email" type="email" autoComplete="email" required defaultValue={state?.email} />
      <Field label="비밀번호" name="password" type="password" autoComplete="current-password" required />
      <SubmitButton pending={pending}>로그인</SubmitButton>
      <p className="text-center text-sm">
        <Link href="/forgot-password" className="text-muted underline underline-offset-4 hover:text-ink">
          비밀번호를 잊으셨나요?
        </Link>
      </p>
    </form>
  );
}
