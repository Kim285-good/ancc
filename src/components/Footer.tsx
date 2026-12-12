import { NavLink, type LinkOverrides } from "@/components/NavLink";
import { navItems, site } from "@/config/site";

export function Footer({ linkOverrides }: { linkOverrides?: LinkOverrides }) {
  const { contact, links } = site;
  const social = [
    { label: "YouTube", href: links.youtube },
    { label: "Instagram", href: links.instagram },
    { label: "카카오톡 채널", href: links.kakao },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto bg-surface text-ink-80">
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-xl font-semibold text-ink">{site.name}</p>
          <p className="mt-1 text-sm font-semibold text-faint">{site.nameEn}</p>
          <address className="mt-8 space-y-1.5 text-sm not-italic">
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
            <p className="text-faint">
              {site.name}(SINCE {site.foundedYear})는 {site.denomination} 교단에 속한 교회입니다.
            </p>
          </address>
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

        <nav aria-label="사이트맵" className="grid grid-cols-2 gap-x-12 gap-y-8 text-sm sm:grid-cols-3 lg:grid-cols-5">
          {navItems.map((item) => (
            <div key={item.href}>
              <NavLink overrides={linkOverrides} href={item.href} className="font-semibold text-ink hover:underline">
                {item.label}
              </NavLink>
              <ul className="mt-3 space-y-2">
                {item.children.map((c) => (
                  <li key={c.href}>
                    <NavLink overrides={linkOverrides} href={c.href} className="hover:text-accent">
                      {c.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex items-center justify-between gap-4 py-5 text-xs text-faint">
          <p>© {site.nameEn}. All rights reserved.</p>
          <a href="#" className="font-semibold tracking-widest hover:text-accent">
            ↑ TOP
          </a>
        </div>
      </div>
    </footer>
  );
}
