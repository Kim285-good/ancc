"use client";

import { useActionState, useEffect, useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

type State = { error?: string; message?: string } | undefined;

/**
 * 버튼을 누르면 확인 창을 띄우고, 확인하면 action 을 실행합니다.
 * children 으로 비밀번호 입력 등 추가 입력칸을, hidden 으로 숨은 값을 넣을 수 있습니다.
 */
export function ConfirmForm({
  action,
  trigger,
  triggerClassName,
  title,
  description,
  confirmLabel,
  danger,
  hidden,
  children,
}: {
  action: (prev: State, form: FormData) => Promise<State>;
  trigger: ReactNode;
  triggerClassName?: string;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  hidden?: Record<string, string>;
  children?: ReactNode;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialogRef.current?.close();

  // 성공 메시지가 오면 창을 닫습니다 (오류면 창 안에 보여 줌)
  useEffect(() => {
    if (state?.message) dialogRef.current?.close();
  }, [state]);

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={triggerClassName}>
        {trigger}
      </button>
      {state?.message && <p className="mt-2 text-sm text-accent">{state.message}</p>}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-ink backdrop:bg-black/40"
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {description && <div className="mt-2 text-sm leading-relaxed text-muted">{description}</div>}
        <form action={formAction} className="mt-5 space-y-4">
          {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          {children}
          {state?.error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
              {state.error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={close}
              autoFocus
              className="h-11 rounded-xl border border-line bg-white text-sm font-semibold transition hover:bg-surface"
            >
              취소
            </button>
            <SubmitButton danger={danger}>{confirmLabel}</SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}

function SubmitButton({ danger, children }: { danger?: boolean; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`h-11 rounded-xl text-sm font-semibold text-white transition disabled:opacity-60 ${
        danger ? "bg-red-700 hover:bg-red-800" : "bg-accent hover:bg-accent-focus"
      }`}
    >
      {pending ? "처리 중…" : children}
    </button>
  );
}
