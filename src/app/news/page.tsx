import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui";
import { getNotices } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "공지사항" };

export default async function NoticesPage() {
  const notices = await getNotices();

  return (
    <Section>
      {notices.length === 0 ? (
        <p className="text-muted">등록된 공지가 없습니다.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {notices.map((n) => (
            <li key={n.id}>
              <Link href={`/news/${n.id}`} className="group flex items-center justify-between gap-4 py-5">
                <span className="flex min-w-0 items-center gap-2">
                  {n.pinned && (
                    <span className="shrink-0 rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-white">공지</span>
                  )}
                  <span className="truncate text-lg font-medium group-hover:underline">{n.title}</span>
                </span>
                <span className="shrink-0 text-sm text-muted">{formatDateShort(n.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
