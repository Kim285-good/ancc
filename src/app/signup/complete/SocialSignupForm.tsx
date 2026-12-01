"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { PrivacyAgree } from "@/components/auth/PrivacyAgree";
import { ProfileFields } from "@/components/auth/ProfileFields";
import { submitKeepingValues } from "@/components/auth/submitKeepingValues";
import { completeSocialSignup } from "@/lib/auth/actions";

/** 소셜 로그인 후 필수 정보를 받는 폼. 소셜 계정에서 받은 이름/이메일을 미리 채워 둡니다. */
export function SocialSignupForm({ defaultName, defaultEmail }: { defaultName?: string; defaultEmail?: string }) {
  const [state, action, pending] = useActionState(completeSocialSignup, undefined);

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>

      <ProfileFields values={{ name: defaultName, email: defaultEmail }} errors={state?.errors ?? {}} />
      <PrivacyAgree error={state?.errors?.agree} />

      <SubmitButton pending={pending}>가입 완료</SubmitButton>
    </form>
  );
}
