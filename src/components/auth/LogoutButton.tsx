"use client";

import { useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { logout } from "@/lib/auth/actions";

/** 로그아웃 버튼: 누르면 한 번 더 확인한 뒤 로그아웃합니다. */
export function LogoutButton({
  children = "로그아웃",
  className,
  title = "로그아웃 하시겠습니까?",
  description,
  confirmLabel = "로그아웃",
}: {
  children?: ReactNode;
  className?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={className}>
        {children}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => e.target === e.currentTarget && close()} // 바깥 클릭 시 닫기
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-ink backdrop:bg-black/40"
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
        <form action={logout} className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={close}
            autoFocus
            className="h-11 rounded-xl border border-line bg-white text-sm font-semibold transition hover:bg-surface"
          >
            취소
          </button>
          <ConfirmButton>{confirmLabel}</ConfirmButton>
        </form>
      </dialog>
    </>
  );
}

function ConfirmButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-11 rounded-full bg-accent text-sm font-semibold text-white transition hover:bg-accent-focus disabled:opacity-60"
    >
      {pending ? "처리 중…" : children}
    </button>
  );
}
