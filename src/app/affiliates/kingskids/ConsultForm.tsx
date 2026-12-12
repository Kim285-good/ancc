"use client";

import { useActionState, useState, type ReactNode } from "react";
import { requestConsultation, type ConsultState, type ConsultValues } from "./actions";

const empty: ConsultValues = { parentName: "", phone: "", childName: "", childBirthDate: "", program: "", preferredDate: "", preferredTime: "", message: "" };

const input =
  "mt-2 block h-12 w-full rounded-xl border bg-white px-4 text-[17px] outline-none transition focus:border-accent-focus focus:ring-2 focus:ring-accent-focus/20";

/** 상담 예약 신청 폼 (희망 날짜·시간대를 받아 저장하고, 담당자가 전화로 확정합니다) */
export function ConsultForm({ programs, times, phone }: { programs: string[]; times: string[]; phone: string }) {
  const [state, action, pending] = useActionState(requestConsultation, undefined);
  // "다른 상담 신청하기"를 누르면 그때의 결과를 숨기고 빈 폼을 다시 보여줍니다.
  const [dismissed, setDismissed] = useState<ConsultState>(undefined);
  const [again, setAgain] = useState(0);
  const showing = state !== dismissed ? state : undefined;
  const values = showing?.values ?? empty;
  const errors = showing?.errors ?? {};

  // 날짜 선택 범위는 입력칸을 누를 때 정합니다. (미리 렌더링 중에는 현재 시각을 쓸 수 없음 · 서버에서 다시 검사)
  const day = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  if (showing?.done) {
    return (
      <div role="status" className="rounded-2xl bg-white p-8 text-center md:p-12">
        <p className="text-[28px] leading-[1.14] font-semibold">신청이 접수되었습니다</p>
        <p className="mt-4 text-ink-80">
          담당 선생님이 확인 후 <b className="font-semibold">{values.phone}</b> 으로 연락드려 상담 일정을 확정해 드립니다.
          <br />
          급하신 경우 <a href={`tel:${phone}`} className="text-accent hover:underline">{phone}</a> 으로 전화 주세요.
        </p>
        <button type="button" onClick={() => {
            setDismissed(state);
            setAgain((n) => n + 1);
          }} className="mt-8 rounded-full border border-accent px-[22px] py-[11px] text-accent hover:bg-accent-soft">
          다른 상담 신청하기
        </button>
      </div>
    );
  }

  const err = (k: keyof typeof errors) => (errors[k] ? "border-red-600" : "border-line");
  const describe = (k: string) => (errors[k as keyof typeof errors] ? `c-${k}-error` : undefined);

  return (
    <form key={`${again}-${JSON.stringify(values)}`} action={action} noValidate className="space-y-6 rounded-2xl bg-white p-6 md:p-10">
      {showing?.message && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {showing.message}
        </p>
      )}

      {/* 자동 등록 방지용 칸 (사람에게는 보이지 않음) */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          회사
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-[21px] font-semibold">보호자 정보</legend>
        <Field id="parentName" label="보호자 성함" error={errors.parentName}>
          <input id="parentName" name="parentName" required maxLength={30} autoComplete="name" defaultValue={values.parentName} aria-invalid={!!errors.parentName || undefined} aria-describedby={describe("parentName")} className={`${input} ${err("parentName")}`} />
        </Field>
        <Field id="phone" label="연락처" error={errors.phone}>
          <input id="phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="010-1234-5678" defaultValue={values.phone} aria-invalid={!!errors.phone || undefined} aria-describedby={describe("phone")} className={`${input} ${err("phone")}`} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-[21px] font-semibold">자녀 정보</legend>
        <Field id="childName" label="자녀 이름" optional error={errors.childName}>
          <input id="childName" name="childName" maxLength={30} autoComplete="off" defaultValue={values.childName} aria-invalid={!!errors.childName || undefined} aria-describedby={describe("childName")} className={`${input} ${err("childName")}`} />
        </Field>
        <Field id="childBirthDate" label="자녀 생년월일" optional error={errors.childBirthDate}>
          <input id="childBirthDate" name="childBirthDate" type="date" min="2005-01-01" onFocus={(e) => (e.currentTarget.max = day(0))} defaultValue={values.childBirthDate} aria-invalid={!!errors.childBirthDate || undefined} aria-describedby={describe("childBirthDate")} className={`${input} ${err("childBirthDate")}`} />
        </Field>
        <Field id="program" label="관심 있는 과정" error={errors.program} className="sm:col-span-2">
          <select id="program" name="program" required defaultValue={values.program} aria-invalid={!!errors.program || undefined} aria-describedby={describe("program")} className={`${input} ${err("program")}`}>
            <option value="" disabled>
              선택해 주세요
            </option>
            {[...programs, "잘 모르겠어요"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-1 text-[21px] font-semibold">희망 상담 일시</legend>
        <p className="mb-3 text-sm text-muted sm:col-span-2">원하시는 날짜와 시간대를 고르시면, 담당 선생님이 전화로 확정해 드립니다.</p>
        <Field id="preferredDate" label="날짜" error={errors.preferredDate}>
          <input id="preferredDate" name="preferredDate" type="date" required onFocus={(e) => ((e.currentTarget.min = day(1)), (e.currentTarget.max = day(90)))} defaultValue={values.preferredDate} aria-invalid={!!errors.preferredDate || undefined} aria-describedby={describe("preferredDate")} className={`${input} ${err("preferredDate")}`} />
        </Field>
        <fieldset className="sm:col-span-1">
          <legend className="text-sm font-semibold">시간대</legend>
          <div className="mt-2 grid gap-2" aria-describedby={describe("preferredTime")}>
            {times.map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
                <input type="radio" name="preferredTime" value={t} defaultChecked={values.preferredTime === t} className="size-4 accent-[var(--color-accent)]" />
                <span className="tabular-nums">{t}</span>
              </label>
            ))}
          </div>
          {errors.preferredTime && (
            <p id="c-preferredTime-error" className="mt-1.5 text-sm text-red-700">
              {errors.preferredTime}
            </p>
          )}
        </fieldset>
        <Field id="message" label="궁금하신 점" optional error={errors.message} className="sm:col-span-2">
          <textarea id="message" name="message" rows={4} maxLength={500} defaultValue={values.message} placeholder="예) 7세 아이 입학 상담을 받고 싶어요." aria-invalid={!!errors.message || undefined} aria-describedby={describe("message")} className={`${input} h-auto py-3 ${err("message")}`} />
        </Field>
      </fieldset>

      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" name="agree" className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]" aria-describedby={describe("agree")} />
          <span>
            <b className="font-semibold">[필수] 개인정보 수집·이용에 동의합니다.</b>
            <span className="block text-muted">
              수집 항목: 보호자 성함, 연락처, 자녀 이름·생년월일(선택) · 목적: 상담 일정 안내 · 보관: 상담 완료 후 1년
            </span>
          </span>
        </label>
        {errors.agree && (
          <p id="c-agree-error" className="mt-1.5 text-sm text-red-700">
            {errors.agree}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="rounded-full bg-accent px-[28px] py-[14px] text-[17px] text-white hover:bg-accent-focus disabled:opacity-60">
          {pending ? "신청 중…" : "상담 예약 신청"}
        </button>
        <p className="text-sm text-muted">
          전화 상담: <a href={`tel:${phone}`} className="text-accent hover:underline">{phone}</a>
        </p>
      </div>
    </form>
  );
}

function Field({ id, label, optional, error, className = "", children }: { id: string; label: string; optional?: boolean; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted">(선택)</span>}
      </label>
      {children}
      {error && (
        <p id={`c-${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
