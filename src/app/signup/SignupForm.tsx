"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/auth/AuthCard";
import { signup } from "@/lib/auth/actions";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  const e = state?.errors ?? {};
  const v = state?.values;

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage>{state?.message}</FormMessage>

      <Field label="이름" name="name" autoComplete="name" required defaultValue={v?.name} error={e.name} />
      <Field label="이메일" name="email" type="email" autoComplete="email" required defaultValue={v?.email} error={e.email} />
      <Field
        label="휴대폰 번호"
        name="phone"
        type="tel"
        autoComplete="tel"
        optional
        placeholder="010-1234-5678"
        defaultValue={v?.phone}
        error={e.phone}
      />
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

      <div className="rounded-xl bg-surface p-4">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="agree"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
            aria-describedby="agree-detail"
            aria-invalid={e.agree ? true : undefined}
          />
          <span className="font-semibold">[필수] 개인정보 수집·이용에 동의합니다</span>
        </label>
        <details id="agree-detail" className="mt-2 pl-8 text-sm text-muted">
          <summary className="cursor-pointer">내용 보기</summary>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li>수집 항목: 이름, 이메일, 휴대폰 번호(선택)</li>
            <li>이용 목적: 회원 관리, 교회 소식 안내</li>
            <li>보유 기간: 회원 탈퇴 시까지</li>
          </ul>
        </details>
        {e.agree && <p className="mt-2 pl-8 text-sm text-red-700">{e.agree}</p>}
      </div>

      <SubmitButton pending={pending}>가입하기</SubmitButton>
    </form>
  );
}
