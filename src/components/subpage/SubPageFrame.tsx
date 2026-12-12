"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { findNav, navItems } from "@/config/site";

/**
 * 하위 페이지 공통 틀 (교회소개 · 예배안내 · 설교 · 교회소식)
 * - 왼쪽: 섹션 메뉴 카드 + 전체 메뉴 아코디언 (데스크톱)
 * - 오른쪽 위: 홈 > 대메뉴 ▾ > 하위메뉴 ▾ 경로 (모바일에서는 이게 메뉴 역할)
 * - 페이지 제목 + 밑줄
 */
export function SubPageFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const nav = findNav(pathname);
  if (!nav) return <>{children}</>;
  const { section, page } = nav;

  return (
    <div className="container-page grid gap-10 py-10 md:py-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
      <SectionSidebar pathname={pathname} sectionHref={section.href} />

      <div className="min-w-0">
        <Breadcrumb sectionHref={section.href} pageHref={page.href} />
        <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{page.label}</h1>
        <div className="relative mt-6 mb-10 h-px bg-line md:mb-12">
          <span className="absolute top-0 left-0 h-0.5 w-12 -translate-y-px bg-accent" />
        </div>
        {children}
      </div>
    </div>
  );
}

// ── 왼쪽 섹션 메뉴 ─────────────────────────────────────

function SectionSidebar({ pathname, sectionHref }: { pathname: string; sectionHref: string }) {
  const current = navItems.find((s) => s.href === sectionHref)!;
  const [open, setOpen] = useState<string>(sectionHref);

  // 다른 섹션으로 이동하면 그 섹션을 펼칩니다.
  const [lastSection, setLastSection] = useState(sectionHref);
  if (lastSection !== sectionHref) {
    setLastSection(sectionHref);
    setOpen(sectionHref);
  }

  const activeChild = findNav(pathname)?.page.href;

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-28 space-y-5">
        <div className="rounded-2xl bg-gradient-to-br from-surface to-accent-soft p-6 ring-1 ring-line">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-accent uppercase">Section Menu</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{current.label}</p>
        </div>

        <nav aria-label="섹션 메뉴" className="overflow-hidden rounded-2xl ring-1 ring-line">
          <ul className="divide-y divide-line">
            {navItems.map((s) => {
              const expanded = open === s.href;
              const isCurrent = s.href === sectionHref;
              return (
                <li key={s.href}>
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? "" : s.href)}
                    aria-expanded={expanded}
                    className={`flex w-full items-center justify-between px-5 py-4 text-left font-bold transition-colors ${
                      expanded && isCurrent ? "bg-ink text-white" : "bg-white hover:bg-surface"
                    }`}
                  >
                    {s.label}
                    <Chevron className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                  </button>
                  {expanded && (
                    <ul className="bg-surface py-2">
                      {s.children.map((c) => {
                        const active = c.href === activeChild && isCurrent;
                        return (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              aria-current={active ? "page" : undefined}
                              className={`flex items-center gap-2.5 px-5 py-2.5 text-[15px] ${
                                active ? "bg-accent-soft font-semibold text-ink" : "text-muted hover:text-ink"
                              }`}
                            >
                              <span className={`size-1 rounded-full ${active ? "bg-accent" : "bg-muted/50"}`} />
                              {c.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

// ── 경로 (드롭다운) ────────────────────────────────────

function Breadcrumb({ sectionHref, pageHref }: { sectionHref: string; pageHref: string }) {
  const section = navItems.find((s) => s.href === sectionHref)!;
  const page = section.children.find((c) => c.href === pageHref)!;

  return (
    <nav aria-label="현재 위치" className="flex flex-wrap items-center gap-2 text-sm">
      <Link
        href="/"
        aria-label="홈"
        className="flex size-10 items-center justify-center rounded-xl bg-surface text-ink ring-1 ring-line hover:text-accent"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 3.2 2.5 11h2.8v9h5v-6h3.4v6h5v-9h2.8z" />
        </svg>
      </Link>
      <Sep />
      <Dropdown label={section.label} items={navItems.map((s) => ({ href: s.href, label: s.label }))} current={section.href} />
      <Sep />
      <Dropdown label={page.label} items={[...section.children]} current={page.href} />
    </nav>
  );
}

function Dropdown({ label, items, current }: { label: string; items: { href: string; label: string }[]; current: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex h-10 items-center gap-3 rounded-xl bg-white px-4 font-medium ring-1 ring-line hover:ring-ink/30"
      >
        {label}
        <Chevron className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul className="absolute top-full left-0 z-30 mt-2 min-w-full rounded-xl bg-white py-2 whitespace-nowrap shadow-lg ring-1 ring-line">
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={it.href === current ? "page" : undefined}
                className={`block px-4 py-2 ${it.href === current ? "font-semibold text-accent" : "hover:bg-surface"}`}
              >
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Sep() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-line" aria-hidden>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
