"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { navItems, site } from "@/config/site";

/**
 * 상단 영역
 * - 주 메뉴: 데스크톱은 마우스를 올리거나 키보드로 들어가면 전체 메뉴가 펼쳐지고, 모바일은 전체 화면 메뉴
 *
 * auth / mobileAuth: 로그인 상태 영역 (layout 에서 서버 컴포넌트로 넘겨받음. 데스크톱 메뉴줄 오른쪽용 / 모바일 메뉴용)
 */
export function Header({ auth, mobileAuth }: { auth?: ReactNode; mobileAuth?: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // 홈 화면 맨 위에서는 큰 사진 위에 투명하게 얹히고, 스크롤하거나 메뉴를 열면 원래 배경이 나타납니다.
  // Vercel 이 홈 화면 캐시를 다시 만들 때는 주소가 Next.js 내부 이름인 "/index" 로 들어올 수 있습니다.
  // 이때 홈으로 알아보지 못하면 일반 페이지용 헤더가 캐시에 저장되고, 브라우저는 이를 고치지 않습니다.
  const isHome = pathname === "/" || pathname === "/index";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const overlay = isHome && !scrolled && !megaOpen && !mobileOpen;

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

  return (
    <header data-overlay={overlay || undefined} className={`group/header top-0 z-40 ${isHome ? "fixed inset-x-0" : "sticky"}`}>
      {/* 주 메뉴 */}
      <div
        className={`relative border-b transition-colors duration-300 ${
          overlay ? "border-transparent bg-transparent" : "border-black/5 bg-surface/80 backdrop-blur-xl backdrop-saturate-[1.8]"
        }`}
        style={{ viewTransitionName: "site-header" }}
        onMouseLeave={() => setMegaOpen(false)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMegaOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setMegaOpen(false);
        }}
      >
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo-wordmark.png"
              alt={`${site.name} ${site.shortName} ${site.nameEn}`}
              width={800}
              height={210}
              priority
              className="h-9 w-auto transition duration-300 group-data-overlay/header:brightness-0 group-data-overlay/header:invert md:h-10"
            />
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
                    className={`flex h-full items-center px-4 text-[15px] transition-colors lg:px-6 ${
                      isActive(item.href) ? "font-semibold text-ink" : "text-ink-80 hover:text-accent"
                    } group-data-overlay/header:text-white`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden text-sm md:block">{auth}</div>

          <button
            type="button"
            className="-mr-2 p-2 group-data-overlay/header:text-white md:hidden"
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
          className={`absolute inset-x-0 top-full hidden border-b border-black/5 bg-surface/95 backdrop-blur-xl transition md:block ${
            megaOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <div className="container-page grid grid-cols-5 gap-8 py-10">
            {navItems.map((item, i) => (
              <div key={item.href}>
                <p className="text-sm font-semibold text-muted">
                  {String(i + 1).padStart(2, "0")} · {item.eyebrow}
                </p>
                <Link href={item.href} className="mt-2 block text-[21px] font-semibold hover:text-accent">
                  {item.label}
                </Link>
                <ul className="mt-4 border-t border-line pt-3">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="text-[17px] leading-[2] text-ink-80 hover:text-accent">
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

      {/* 모바일 전체 화면 메뉴: 오른쪽에서 밀려 나옵니다. 닫힌 동안에는 inert 로 포커스·스크린리더에서 제외합니다. */}
      <div
        className="pointer-events-none fixed inset-x-0 top-16 bottom-0 overflow-hidden md:hidden"
        style={{ viewTransitionName: "mobile-menu" }}
      >
        <nav
          id="mobile-menu"
          aria-label="모바일 메뉴"
          inert={!mobileOpen}
          className={`h-full overflow-y-auto overscroll-contain bg-white transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none ${
            mobileOpen ? "pointer-events-auto visible translate-x-0" : "invisible translate-x-full"
          }`}
        >
          <ul className="container-page divide-y divide-line">
            {navItems.map((item, i) => (
              <MobileMenuSection key={item.href} number={i + 1} label={item.label} active={isActive(item.href)}>
                {item.children.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-[15px]">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </MobileMenuSection>
            ))}
          </ul>
          {mobileAuth && <div className="container-page border-t border-line py-5">{mobileAuth}</div>}
        </nav>
      </div>
    </header>
  );
}

/** 모바일 메뉴의 큰 항목. 누르면 하위 메뉴가 부드럽게 펼쳐집니다. 현재 보고 있는 메뉴는 처음부터 펼쳐 둡니다. */
function MobileMenuSection({ number, label, active, children }: { number: number; label: string; active: boolean; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(active);
  const [lastActive, setLastActive] = useState(active);
  if (lastActive !== active) {
    setLastActive(active);
    setOpen(active);
  }

  return (
    <li className="py-2">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id} className="flex w-full items-center justify-between py-3 text-left">
        <span className="flex items-baseline gap-3">
          <span className="text-xs font-semibold text-muted">{String(number).padStart(2, "0")}</span>
          <span className="text-lg font-semibold">{label}</span>
        </span>
        <span aria-hidden className={`text-2xl leading-none text-muted transition duration-300 motion-reduce:transition-none ${open ? "rotate-45" : ""}`}>
          +
        </span>
      </button>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="mb-3 space-y-1 rounded-xl bg-surface p-3">{children}</ul>
        </div>
      </div>
    </li>
  );
}
