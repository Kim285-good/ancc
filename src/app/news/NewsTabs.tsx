"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/news", label: "공지사항" },
  { href: "/news/bulletins", label: "주보" },
  { href: "/news/gallery", label: "사진첩" },
];

export function NewsTabs() {
  const pathname = usePathname();
  const activeHref =
    tabs.slice(1).find((t) => pathname.startsWith(t.href))?.href ?? "/news";

  return (
    <nav className="border-b border-line" aria-label="교회소식 메뉴">
      <ul className="container-page flex gap-6 overflow-x-auto">
        {tabs.map((t) => {
          const active = t.href === activeHref;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px block border-b-2 py-4 text-[15px] font-medium whitespace-nowrap ${
                  active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
