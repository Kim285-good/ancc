"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { ProfileFields } from "@/components/auth/ProfileFields";
import { submitKeepingValues } from "@/components/auth/submitKeepingValues";
import { updateMyProfile } from "@/lib/account/actions";
import type { SignupValues } from "@/lib/auth/validation";

export function ProfileForm({ values, currentPhotoUrl }: { values: SignupValues; currentPhotoUrl?: string }) {
  const [state, action, pending] = useActionState(updateMyProfile, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // 이메일은 인증해야 바뀌므로, 저장한 뒤 입력칸을 지금 쓰는 이메일로 되돌립니다.
  useEffect(() => {
    const input = formRef.current?.elements.namedItem("email");
    if (state?.emailChange && input instanceof HTMLInputElement) input.value = values.email;
  }, [state, values.email]);

  return (
    <form ref={formRef} onSubmit={submitKeepingValues(action)} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>
      <ProfileFields values={values} errors={state?.errors ?? {}} currentPhotoUrl={currentPhotoUrl} />
      {state?.saved && (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
          저장했습니다.
          {state.emailChange?.sent && ` 이메일은 ${state.emailChange.email} 로 보낸 메일의 링크를 눌러야 변경됩니다.`}
        </p>
      )}
      {state?.emailChange && !state.emailChange.sent && (
        <FormMessage>인증 메일을 보내지 못해 이메일은 변경되지 않았습니다. 잠시 후 다시 시도해 주세요.</FormMessage>
      )}
      <SubmitButton pending={pending}>저장하기</SubmitButton>
    </form>
  );
}
