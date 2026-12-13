"use client";

import { useEffect, useId, useRef } from "react";

/**
 * 페이지에 들어올 때마다 뜨는 안내 창: 아카데미는 추후 별도 사이트로 만들 예정.
 * 별도 사이트가 열리면 이 파일과 page.tsx 의 <ComingSoonDialog /> 를 지우세요.
 */
export function ComingSoonDialog({ name }: { name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  // 다른 페이지로 가면 닫고(화면이 숨겨질 때 cleanup), 다시 들어오면 또 엽니다.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white text-center text-ink backdrop:bg-black/40"
    >
      {/* 안쪽 여백을 눌러도 닫히지 않도록 여백은 여기에 둡니다 */}
      <div className="p-7">
        <h2 id={`${id}-title`} className="text-[21px] font-semibold">
          별도 사이트 준비 중
        </h2>
        <p id={`${id}-text`} className="mt-3 leading-relaxed break-keep text-muted">
          {name}는 추후 별도 사이트로 개발될 예정입니다.
        </p>
        <button
          type="button"
          autoFocus
          onClick={() => ref.current?.close()}
          className="mt-6 h-11 w-full rounded-full bg-accent text-[17px] text-white hover:bg-accent-focus"
        >
          확인
        </button>
      </div>
    </dialog>
  );
}
