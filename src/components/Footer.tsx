import { site } from "@/config/site";

export function Footer() {
  const { contact, links } = site;
  const social = [
    { label: "YouTube", href: links.youtube },
    { label: "Instagram", href: links.instagram },
    { label: "카카오톡 채널", href: links.kakao },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto bg-surface text-ink-80">
      {/* 왼쪽: 교회 이름 · 교단 / 오른쪽: 주소 · 연락처 (모바일은 위아래로) */}
      <div className="container-page py-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-xl font-semibold text-ink">{site.name}</span>
              <span className="text-sm font-semibold text-faint">{site.nameEn}</span>
            </p>
            <p className="mt-2 text-sm text-faint">
              {site.name}(SINCE {site.foundedYear})는 {site.denomination} 교단에 속한 교회입니다.
            </p>
          </div>
          <address className="shrink-0 space-y-1.5 text-sm not-italic md:text-right">
            <p>
              {contact.address} {contact.addressDetail}
            </p>
            <p>
              T. <a href={`tel:${contact.phone}`} className="hover:text-accent">{contact.phone}</a>
              {contact.fax && (
                <>
                  <span className="mx-3 text-line">|</span>F. {contact.fax}
                </>
              )}
              {contact.email && (
                <>
                  <span className="mx-3 text-line">|</span>
                  E. <a href={`mailto:${contact.email}`} className="hover:text-accent">{contact.email}</a>
                </>
              )}
            </p>
          </address>
        </div>
        {social.length > 0 && (
          <ul className="mt-6 flex gap-3">
            {social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-full border border-accent px-4 py-1.5 text-xs text-accent hover:bg-accent hover:text-white"
                >
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-line">
        <div className="container-page flex items-center justify-between gap-4 py-4 text-xs text-faint">
          <p>© {site.nameEn}. All rights reserved.</p>
          <a href="#" className="font-semibold tracking-widest hover:text-accent">
            ↑ TOP
          </a>
        </div>
      </div>
    </footer>
  );
}
