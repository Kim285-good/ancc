"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { ProfileFields } from "@/components/auth/ProfileFields";
import { submitKeepingValues } from "@/components/auth/submitKeepingValues";
import { updateMyProfile } from "@/lib/account/actions";
import type { SignupValues } from "@/lib/auth/validation";

export function ProfileForm({ values, currentPhotoUrl }: { values: SignupValues; currentPhotoUrl?: string }) {
  const [state, action, pending] = useActionState(updateMyProfile, undefined);

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>
      <ProfileFields values={values} errors={state?.errors ?? {}} currentPhotoUrl={currentPhotoUrl} />
      {state?.saved && (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
          저장했습니다.
          {state.verificationSent && " 이메일이 바뀌어 새 주소로 인증 메일을 보냈습니다."}
        </p>
      )}
      <SubmitButton pending={pending}>저장하기</SubmitButton>
    </form>
  );
}
