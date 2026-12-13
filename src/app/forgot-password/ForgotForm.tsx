"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { requestPasswordReset } from "@/lib/auth/recovery-actions";

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);

  if (state?.sent) {
    return (
      <p role="status" className="rounded-xl bg-accent-soft px-4 py-4 text-sm leading-relaxed text-accent">
        <strong>{state.email}</strong> 로 가입된 계정이 있다면 안내 메일을 보냈습니다.
        <br />
        메일이 오지 않으면 스팸함을 확인하거나 이메일 주소를 다시 확인해 주세요. 비밀번호 재설정 링크는 1시간 동안 유효합니다.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>
      <Field label="이메일" name="email" type="email" autoComplete="email" required defaultValue={state?.email} />
      <SubmitButton pending={pending}>재설정 메일 받기</SubmitButton>
    </form>
  );
}
