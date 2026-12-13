"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** 홈 화면은 사진이 헤더 뒤까지 꽉 차므로, 안내 띠를 헤더 아래 대신 화면 맨 아래에 둡니다. */
export function BannerPosition({ children }: { children: ReactNode }) {
  return <div className={usePathname() === "/" ? "fixed inset-x-0 bottom-0 z-30" : undefined}>{children}</div>;
}
