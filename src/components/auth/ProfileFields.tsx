"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { GENDERS, PHOTO_MAX_BYTES, PHOTO_TYPES, POSITIONS } from "@/lib/auth/profile";
import type { ProfileErrors, SignupValues } from "@/lib/auth/validation";
import { AddressField } from "./AddressField";
import { Field } from "./AuthCard";

/**
 * 이메일 가입·소셜 가입 공통 입력 항목
 * 증명사진 · 이름 · 이메일 · 생년월일 · 성별 · 직분 · 휴대폰 · 주소
 * (개인정보 동의는 폼 마지막에 <PrivacyAgree /> 로 따로 넣습니다)
 */
export function ProfileFields({ values, errors }: { values?: Partial<SignupValues>; errors: ProfileErrors }) {
  return (
    <>
      <PhotoField error={errors.photo} />
      <Field label="이름" name="name" autoComplete="name" required defaultValue={values?.name} error={errors.name} />
      <Field
        label="이메일"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={values?.email}
        error={errors.email}
      />
      <Field
        label="생년월일"
        name="birthDate"
        type="date"
        autoComplete="bday"
        required
        min="1900-01-01"
        defaultValue={values?.birthDate}
        error={errors.birthDate}
      />
      <GenderField defaultValue={values?.gender} error={errors.gender} />
      <PositionField defaultValue={values?.position} error={errors.position} />
      <Field
        label="휴대폰 번호"
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        placeholder="010-1234-5678"
        defaultValue={values?.phone}
        error={errors.phone}
      />
      <AddressField defaultValues={values} error={errors.address} detailError={errors.addressDetail} />
    </>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-red-700">
      {children}
    </p>
  );
}

/** 증명사진: 고르면 바로 미리보기, 형식·용량은 브라우저에서 먼저 확인 (서버에서도 다시 검사) */
function PhotoField({ error }: { error?: string }) {
  const [preview, setPreview] = useState<string>();
  const [localError, setLocalError] = useState<string>();
  const shownError = localError ?? error;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setLocalError(undefined);
    setPreview(undefined);
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setLocalError("JPG, PNG, WEBP 형식의 사진만 올릴 수 있습니다.");
      e.target.value = "";
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setLocalError(`사진은 ${PHOTO_MAX_BYTES / 1024 / 1024}MB 이하로 올려 주세요.`);
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div>
      <span className="block text-sm font-semibold">증명사진</span>
      <div className="mt-2 flex items-end gap-4">
        <div
          className={`flex aspect-[3/4] w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-surface text-xs text-muted ${
            shownError ? "border-red-600" : "border-line"
          }`}
        >
          {preview ? (
            // 업로드 전 로컬 미리보기(blob URL)라 next/image 대신 img 를 씁니다.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="선택한 증명사진 미리보기" className="h-full w-full object-cover" />
          ) : (
            "사진 없음"
          )}
        </div>
        <div className="min-w-0">
          <label className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold transition hover:bg-surface focus-within:ring-2 focus-within:ring-ink/10">
            {preview ? "다른 사진 선택" : "사진 선택"}
            <input
              type="file"
              name="photo"
              accept={PHOTO_TYPES.join(",")}
              className="sr-only"
              required
              aria-invalid={shownError ? true : undefined}
              aria-describedby={shownError ? "field-photo-error" : "field-photo-hint"}
              onChange={onChange}
            />
          </label>
          <p id="field-photo-hint" className="mt-1.5 text-sm text-muted">
            얼굴이 잘 보이는 정면 사진 · JPG/PNG/WEBP, {PHOTO_MAX_BYTES / 1024 / 1024}MB 이하
          </p>
        </div>
      </div>
      <ErrorText id="field-photo-error">{shownError}</ErrorText>
    </div>
  );
}

function GenderField({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  return (
    <fieldset aria-describedby={error ? "field-gender-error" : undefined}>
      <legend className="block text-sm font-semibold">성별</legend>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {GENDERS.map((g) => (
          <label
            key={g.value}
            className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border bg-white text-base transition has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/10 ${
              error ? "border-red-600" : "border-line"
            }`}
          >
            <input
              type="radio"
              name="gender"
              value={g.value}
              defaultChecked={defaultValue === g.value}
              className="sr-only"
              required
            />
            {g.label}
          </label>
        ))}
      </div>
      <ErrorText id="field-gender-error">{error}</ErrorText>
    </fieldset>
  );
}

function PositionField({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  return (
    <div>
      <label htmlFor="field-position" className="block text-sm font-semibold">
        직분
      </label>
      <select
        id="field-position"
        name="position"
        required
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "field-position-error" : undefined}
        className={`mt-2 block h-12 w-full rounded-xl border bg-white px-4 text-base outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10 ${
          error ? "border-red-600" : "border-line"
        }`}
      >
        <option value="" disabled>
          선택해 주세요
        </option>
        {POSITIONS.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <ErrorText id="field-position-error">{error}</ErrorText>
    </div>
  );
}
