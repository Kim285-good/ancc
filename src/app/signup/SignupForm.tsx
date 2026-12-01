"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { PrivacyAgree } from "@/components/auth/PrivacyAgree";
import { ProfileFields } from "@/components/auth/ProfileFields";
import { submitKeepingValues } from "@/components/auth/submitKeepingValues";
import { signup } from "@/lib/auth/actions";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  const e = state?.errors ?? {};

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>

      <ProfileFields errors={e} />
      <Field
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="영문과 숫자를 포함해 8자 이상"
        error={e.password}
      />
      <Field
        label="비밀번호 확인"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        required
        error={e.passwordConfirm}
      />

      <PrivacyAgree error={e.agree} />

      <SubmitButton pending={pending}>가입하기</SubmitButton>
    </form>
  );
}
