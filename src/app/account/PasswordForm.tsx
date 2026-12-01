"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { changeMyPassword } from "@/lib/account/actions";

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState(changeMyPassword, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  // 성공하면 입력칸을 비웁니다
  useEffect(() => {
    if (state?.saved) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>
      {hasPassword && (
        <Field
          label="현재 비밀번호"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          error={e.currentPassword}
        />
      )}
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
      {state?.saved && (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
          비밀번호를 {hasPassword ? "변경" : "설정"}했습니다.
        </p>
      )}
      <SubmitButton pending={pending}>{hasPassword ? "비밀번호 변경" : "비밀번호 설정"}</SubmitButton>
    </form>
  );
}
