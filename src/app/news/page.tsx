import type { Metadata } from "next";
import Link from "next/link";
import { getNotices } from "@/lib/data";
import { toPlainText } from "@/lib/rich-text";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "공지사항" };

export default async function NoticesPage() {
  const notices = await getNotices();
  const pinned = notices.filter((n) => n.pinned);
  const others = notices.filter((n) => !n.pinned);

  if (notices.length === 0) return <p className="rounded-3xl bg-surface p-10 text-center text-muted">등록된 공지가 없습니다.</p>;

  return (
    <div className="space-y-10">
      {pinned.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {pinned.map((n) => (
            <li key={n.id}>
              <Link href={`/news/${n.id}`} className="group flex h-full flex-col rounded-2xl bg-tile p-6 text-white transition md:p-7">
                <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">중요</span>
                <span className="mt-4 text-lg font-semibold group-hover:underline">{n.title}</span>
                <span className="mt-2 line-clamp-2 text-sm text-white/70">{n.format === "html" ? toPlainText(n.content) : n.content}</span>
                <span className="mt-auto pt-5 text-xs text-white/50 tabular-nums">{formatDateShort(n.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div>
        <p className="mb-3 text-sm text-muted">
          전체 <b className="text-ink">{notices.length}</b>건
        </p>
        <ul className="divide-y divide-line border-y-2 border-t-ink border-b-line">
          {[...pinned, ...others].map((n, i) => (
            <li key={n.id}>
              <Link href={`/news/${n.id}`} className="group flex items-center gap-4 py-4 md:gap-6">
                <span className={`w-10 shrink-0 text-center text-sm font-semibold ${n.pinned ? "text-ink" : "text-muted tabular-nums"}`}>
                  {n.pinned ? "공지" : notices.length - i}
                </span>
                <span className="min-w-0 flex-1 truncate font-normal group-hover:text-accent">{n.title}</span>
                <span className="shrink-0 text-sm text-muted tabular-nums">{formatDateShort(n.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
