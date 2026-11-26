import Link from "next/link";
import { navItems, site } from "@/config/site";

export function Footer() {
  const { contact, links } = site;
  const social = [
    { label: "YouTube", href: links.youtube },
    { label: "Instagram", href: links.instagram },
    { label: "카카오톡 채널", href: links.kakao },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-lg font-bold">{site.name}</p>
          <p className="mt-1 text-sm text-muted">{site.slogan}</p>
          <address className="mt-6 space-y-1 text-sm not-italic text-muted">
            <p>
              {contact.address} {contact.addressDetail}
            </p>
            <p>
              전화 <a href={`tel:${contact.phone}`} className="hover:text-ink">{contact.phone}</a>
              <span className="mx-2 text-line">|</span>
              이메일 <a href={`mailto:${contact.email}`} className="hover:text-ink">{contact.email}</a>
            </p>
          </address>
        </div>

        <div className="flex gap-12 text-sm">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {social.length > 0 && (
            <ul className="space-y-2">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-5 text-xs text-muted">
          © {site.nameEn}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
