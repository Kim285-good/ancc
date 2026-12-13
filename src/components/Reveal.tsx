"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * 스크롤해서 화면에 들어오는 순간 나타나는 효과 (globals.css 의 data-reveal)
 * - 처음부터 화면 안이나 위쪽에 있는 내용은 숨기지 않습니다.
 * - 자바스크립트가 꺼져 있거나 '동작 줄이기'를 켠 경우에는 효과 없이 그대로 보입니다.
 * - 한 번 나타난 뒤에는 다시 숨기지 않습니다.
 *
 * from: 나타나는 방향 / delay: 여러 개를 차례로 나오게 할 때의 지연(ms)
 */
export function Reveal({
  as: Tag = "div",
  from = "bottom",
  delay = 0,
  className,
  children,
}: {
  as?: "div" | "li";
  from?: "bottom" | "left" | "right";
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.reveal === "shown") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (el.dataset.reveal) el.dataset.reveal = "shown";
          observer.disconnect();
        } else if (entry.boundingClientRect.top > 0) {
          el.dataset.reveal = "hidden";
        }
      },
      // 화면 아래에서 조금 올라왔을 때 시작해야 움직임이 눈에 보입니다.
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      data-from={from}
      className={className}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
