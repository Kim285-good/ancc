import Link from "next/link";
import type { ComponentProps } from "react";

/** 내부 주소 → 바깥 주소 (예: { "/sermons": "https://www.youtube.com/@..." }) */
export type LinkOverrides = Record<string, string | undefined>;

/**
 * 메뉴 링크. overrides 에 바깥 주소가 지정된 메뉴는 새 탭으로 엽니다.
 * (관리자 페이지 > 설정 에서 설교 링크를 넣으면 '설교' 메뉴가 유튜브로 바로 이동)
 */
export function NavLink({ href, overrides, children, ...rest }: ComponentProps<typeof Link> & { href: string; overrides?: LinkOverrides }) {
  const external = overrides?.[href];
  if (external) {
    const { onMouseEnter, onFocus, onClick, className } = rest;
    return (
      <a href={external} target="_blank" rel="noreferrer" onMouseEnter={onMouseEnter} onFocus={onFocus} onClick={onClick} className={className}>
        {children}
        <span className="sr-only"> (새 창)</span>
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}
