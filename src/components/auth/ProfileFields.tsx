"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { GENDERS, MOKJANGS, PHOTO_SOURCE_MAX_BYTES, PHOTO_TYPES, POSITIONS } from "@/lib/auth/profile";
import type { ProfileErrors, SignupValues } from "@/lib/auth/validation";
import { AddressField } from "./AddressField";
import { Field } from "./AuthCard";
import { PhoneField } from "./PhoneField";
import { PhotoCropDialog } from "./PhotoCropDialog";

/**
 * 이메일 가입·소셜 가입 공통 입력 항목
 * 증명사진(선택) · 이름 · 이메일 · 생년월일 · 성별 · 직분 · 휴대폰 · 주소
 * (개인정보 동의는 폼 마지막에 <PrivacyAgree /> 로 따로 넣습니다)
 */
export function ProfileFields({
  values,
  errors,
  currentPhotoUrl,
}: {
  values?: Partial<SignupValues>;
  errors: ProfileErrors;
  /** 내 정보 수정: 지금 등록된 사진 주소 */
  currentPhotoUrl?: string;
}) {
  return (
    <>
      <PhotoField error={errors.photo} currentUrl={currentPhotoUrl} />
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
      <SelectField name="position" label="직분" options={POSITIONS} defaultValue={values?.position} error={errors.position} />
      <SelectField
        name="mokjang"
        label="소속 목장"
        hint="모든 성도는 한 목장에 소속됩니다. 잘 모르시면 ‘모르겠음’을 선택해 주세요."
        options={MOKJANGS}
        defaultValue={values?.mokjang}
        error={errors.mokjang}
      />
      <PhoneField defaultValue={values?.phone} error={errors.phone} />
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

/**
 * 증명사진: 사진을 고르면 크롭 창이 열리고, 3:4로 자른 600×800 JPEG 가 폼의 photo 로 제출됩니다.
 * (원본은 올리지 않습니다. 형식·용량은 서버에서도 다시 검사)
 */
function PhotoField({ error, currentUrl }: { error?: string; currentUrl?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const croppedRef = useRef<File | null>(null); // 마지막으로 확정한 사진 (크롭 취소 시 되돌리기용)
  const [source, setSource] = useState<string>(); // 크롭 중인 원본 (blob URL)
  const [lastSource, setLastSource] = useState<string>(); // "다시 자르기"용 원본
  const [preview, setPreview] = useState<string>(); // 새로 자른 사진 (blob URL)
  const shownPhoto = preview ?? currentUrl;
  const [localError, setLocalError] = useState<string>();
  const shownError = localError ?? error;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  useEffect(() => () => void (lastSource && URL.revokeObjectURL(lastSource)), [lastSource]);

  /** input 의 파일을 바꿉니다 (null 이면 비움) */
  function setInputFile(file: File | null) {
    const input = inputRef.current;
    if (!input) return;
    const dt = new DataTransfer();
    if (file) dt.items.add(file);
    input.files = dt.files;
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return setInputFile(croppedRef.current); // 선택 창에서 취소
    setLocalError(undefined);
    if (!PHOTO_TYPES.includes(file.type)) {
      setLocalError("JPG, PNG, WEBP 형식의 사진만 올릴 수 있습니다.");
      return setInputFile(croppedRef.current);
    }
    if (file.size > PHOTO_SOURCE_MAX_BYTES) {
      setLocalError(`사진은 ${PHOTO_SOURCE_MAX_BYTES / 1024 / 1024}MB 이하로 골라 주세요.`);
      return setInputFile(croppedRef.current);
    }
    setSource(URL.createObjectURL(file));
  }

  function onCropDone(file: File) {
    croppedRef.current = file;
    setInputFile(file);
    setPreview(URL.createObjectURL(file));
    if (source !== lastSource) setLastSource(source);
    setSource(undefined);
  }

  function onCropCancel() {
    setInputFile(croppedRef.current); // 이전에 확정한 사진으로 되돌림
    if (source !== lastSource && source) URL.revokeObjectURL(source);
    setSource(undefined);
  }

  return (
    <div>
      <span className="block text-sm font-semibold">
        증명사진 <span className="font-normal text-muted">(선택)</span>
      </span>
      <div className="mt-2 flex items-end gap-4">
        <div
          className={`flex aspect-[3/4] w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-surface text-xs text-muted ${
            shownError ? "border-red-600" : "border-line"
          }`}
        >
          {shownPhoto ? (
            // blob URL 미리보기·권한 확인 후 이동하는 주소라 next/image 대신 img 를 씁니다.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownPhoto} alt="증명사진" className="h-full w-full object-cover" />
          ) : (
            "3 × 4"
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold transition hover:bg-surface focus-within:ring-2 focus-within:ring-ink/10">
              {shownPhoto ? "다른 사진 선택" : "사진 선택"}
              <input
                ref={inputRef}
                type="file"
                name="photo"
                accept={PHOTO_TYPES.join(",")}
                className="sr-only"
                aria-invalid={shownError ? true : undefined}
                aria-describedby={shownError ? "field-photo-error" : "field-photo-hint"}
                onChange={onChange}
              />
            </label>
            {lastSource && (
              <button
                type="button"
                onClick={() => setSource(lastSource)}
                className="h-10 rounded-xl border border-line bg-white px-4 text-sm font-semibold transition hover:bg-surface"
              >
                다시 자르기
              </button>
            )}
          </div>
          <p id="field-photo-hint" className="text-sm text-muted">
            {currentUrl && !preview
              ? "바꾸려면 새 사진을 선택하세요 · 3:4 비율로 잘라서 올립니다"
              : "얼굴이 잘 보이는 정면 사진 · 3:4 비율로 잘라서 올립니다"}
          </p>
        </div>
      </div>
      <ErrorText id="field-photo-error">{shownError}</ErrorText>
      {source && <PhotoCropDialog src={source} onDone={onCropDone} onCancel={onCropCancel} />}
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

function SelectField({
  name,
  label,
  hint,
  options,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  hint?: string;
  options: readonly string[];
  defaultValue?: string;
  error?: string;
}) {
  const id = `field-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      <select
        id={id}
        name={name}
        required
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-2 block h-12 w-full rounded-xl border bg-white px-4 text-base outline-none transition focus:border-accent-focus focus:ring-2 focus:ring-accent-focus/20 ${
          error ? "border-red-600" : "border-line"
        }`}
      >
        <option value="" disabled>
          선택해 주세요
        </option>
        {options.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}
