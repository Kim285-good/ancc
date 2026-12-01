"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { resetPassword } from "@/lib/auth/recovery-actions";

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  const e = state?.errors ?? {};

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>
      <input type="hidden" name="token" value={token} />
      <Field
        label="새 비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="영문과 숫자를 포함해 8자 이상"
        error={e.password}
      />
      <Field
        label="새 비밀번호 확인"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        required
        error={e.passwordConfirm}
      />
      <SubmitButton pending={pending}>비밀번호 변경</SubmitButton>
    </form>
  );
}
