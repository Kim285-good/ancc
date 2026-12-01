"use client";

import { startTransition, type FormEvent } from "react";

/**
 * <form action={...}> 은 제출 후 입력값을 초기화하는데, 파일(증명사진)은 다시 채울 수 없어
 * 오류가 나면 사진을 다시 골라야 합니다. onSubmit 으로 직접 보내 입력값을 그대로 둡니다.
 */
export function submitKeepingValues(action: (form: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => action(form));
  };
}
