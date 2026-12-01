"use client";

import { useLayoutEffect, useRef, useState, type ChangeEvent } from "react";
import { Field } from "./AuthCard";

/** 숫자만 남겨 010-1234-5678 / 011-123-4567 형태로 만듭니다. */
export function formatPhone(input: string) {
  const d = input.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  // 010 은 항상 3-4-4, 그 외(011 등)는 10자리까지 3-3-4, 11자리면 3-4-4
  const mid = d.startsWith("010") || d.length === 11 ? 4 : 3;
  if (d.length <= 3 + mid) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 3 + mid)}-${d.slice(3 + mid)}`;
}

const digitsBefore = (s: string, pos: number) => s.slice(0, pos).replace(/\D/g, "").length;

/** 숫자 n개 뒤의 위치 (커서를 같은 숫자 뒤에 두기 위해) */
function positionAfterDigits(s: string, n: number) {
  if (n === 0) return 0;
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (/\d/.test(s[i]) && ++count === n) return i + 1;
  }
  return s.length;
}

/** 휴대폰 번호: 입력하는 동안 하이픈(-)을 자동으로 넣습니다. */
export function PhoneField({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  const [value, setValue] = useState(() => formatPhone(defaultValue ?? ""));
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<number | null>(null);

  // 다시 포맷하면 커서가 끝으로 튀므로, 입력하던 숫자 바로 뒤로 되돌립니다.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && caretRef.current !== null && document.activeElement === input) {
      input.setSelectionRange(caretRef.current, caretRef.current);
    }
    caretRef.current = null;
  }, [value]);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    let raw = e.target.value;
    let caret = e.target.selectionStart ?? raw.length;

    // 하이픈만 지운 경우(숫자 개수가 그대로)에는 그 앞의 숫자를 지웁니다.
    const deleting = (e.nativeEvent as InputEvent).inputType === "deleteContentBackward";
    if (deleting && raw.replace(/\D/g, "") === value.replace(/\D/g, "") && caret > 0) {
      raw = raw.slice(0, caret - 1) + raw.slice(caret);
      caret -= 1;
    }

    const next = formatPhone(raw);
    caretRef.current = positionAfterDigits(next, digitsBefore(raw, caret));
    setValue(next);
  }

  return (
    <Field
      ref={inputRef}
      label="휴대폰 번호"
      name="phone"
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      required
      placeholder="010-1234-5678"
      maxLength={13}
      value={value}
      onChange={onChange}
      error={error}
    />
  );
}
