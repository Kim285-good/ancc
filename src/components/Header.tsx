"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { navItems, site } from "@/config/site";

/**
 * 상단 영역
 * - 얇은 상단 줄: 관련 링크(유튜브 등) + 로그인 상태
 * - 주 메뉴: 데스크톱은 마우스를 올리거나 키보드로 들어가면 전체 메뉴가 펼쳐지고, 모바일은 전체 화면 메뉴
 *
 * auth / mobileAuth: 로그인 상태 영역 (layout 에서 서버 컴포넌트로 넘겨받음. 상단 줄용 / 모바일 메뉴용)
 */
export function Header({ auth, mobileAuth }: { auth?: ReactNode; mobileAuth?: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // 페이지를 옮기면 메뉴를 닫습니다.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMegaOpen(false);
  }

  // 모바일 메뉴가 열려 있는 동안 뒤 화면이 스크롤되지 않게 합니다.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const external = [
    { label: "YouTube", href: site.links.youtube },
    { label: "Instagram", href: site.links.instagram },
    { label: "카카오톡 채널", href: site.links.kakao },
  ].filter((l) => l.href);

  return (
    <header className="sticky top-0 z-40">
      {/* 상단 줄 */}
      <div className="hidden bg-ink text-white/70 md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <ul className="flex gap-5">
            {external.length > 0 ? (
              external.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer" className="hover:text-white">
                    {l.label} ↗
                  </a>
                </li>
              ))
            ) : (
              <li className="tracking-[0.2em] uppercase">{site.nameEn}</li>
            )}
          </ul>
          {auth}
        </div>
      </div>

      {/* 주 메뉴 */}
      <div
        className="relative border-b border-line bg-white/95 backdrop-blur"
        onMouseLeave={() => setMegaOpen(false)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMegaOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setMegaOpen(false);
        }}
      >
        <div className="container-page flex h-16 items-center justify-between md:h-20">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight">{site.name}</span>
            <span className="hidden text-[11px] font-semibold tracking-[0.2em] text-muted uppercase sm:inline">{site.nameEn}</span>
          </Link>

          <nav aria-label="주 메뉴" className="hidden h-full md:block">
            <ul className="flex h-full">
              {navItems.map((item) => (
                <li key={item.href} className="h-full">
                  <Link
                    href={item.href}
                    onMouseEnter={() => setMegaOpen(true)}
                    onFocus={() => setMegaOpen(true)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative flex h-full items-center px-5 text-[16px] font-semibold transition-colors lg:px-7 ${
                      isActive(item.href) ? "text-accent" : "text-ink hover:text-accent"
                    }`}
                  >
                    {item.label}
                    {isActive(item.href) && <span className="absolute inset-x-5 bottom-0 h-0.5 bg-accent lg:inset-x-7" />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            className="-mr-2 p-2 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {mobileOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>

        {/* 데스크톱 펼침 메뉴: 모든 메뉴의 하위 항목을 한 번에 보여줍니다 */}
        <div
          className={`absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-[0_24px_48px_-24px_rgba(0,0,0,0.18)] transition md:block ${
            megaOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <div className="container-page grid grid-cols-4 gap-8 py-10">
            {navItems.map((item, i) => (
              <div key={item.href}>
                <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                  {String(i + 1).padStart(2, "0")} · {item.eyebrow}
                </p>
                <Link href={item.href} className="mt-2 block text-lg font-bold hover:text-accent">
                  {item.label}
                </Link>
                <ul className="mt-5 space-y-2 border-t border-line pt-5">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="text-[15px] text-ink/80 hover:text-accent">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 모바일 전체 화면 메뉴 */}
      {mobileOpen && (
        <nav id="mobile-menu" aria-label="모바일 메뉴" className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-white md:hidden">
          <ul className="container-page divide-y divide-line">
            {navItems.map((item, i) => (
              <li key={item.href}>
                <details className="group py-2" open={isActive(item.href)}>
                  <summary className="flex cursor-pointer list-none items-center justify-between py-3">
                    <span className="flex items-baseline gap-3">
                      <span className="text-xs font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-lg font-bold">{item.label}</span>
                    </span>
                    <span aria-hidden className="text-2xl leading-none text-muted transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <ul className="mb-3 space-y-1 rounded-xl bg-surface p-3">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-[15px]">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
          {mobileAuth && <div className="container-page border-t border-line py-5">{mobileAuth}</div>}
        </nav>
      )}
    </header>
  );
}
