import type { Metadata } from "next";
import { getBulletins } from "@/lib/data";
import { formatDate, formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "주보" };

export default async function BulletinsPage() {
  const bulletins = await getBulletins();
  const [latest, ...rest] = bulletins;

  if (!latest) return <p className="rounded-3xl bg-surface p-10 text-center text-muted">등록된 주보가 없습니다.</p>;

  return (
    <div className="space-y-12">
      <section className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white md:flex-row md:items-end md:p-12">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-white/60 uppercase">This Week</p>
          <p className="mt-4 text-3xl font-bold tracking-tight">{latest.title}</p>
          <p className="mt-2 text-white/70">{formatDate(latest.date)}</p>
        </div>
        {latest.fileUrl ? (
          <a href={latest.fileUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90">
            주보 보기 ↗
          </a>
        ) : (
          <span className="shrink-0 rounded-full bg-white/10 px-5 py-2.5 text-sm text-white/70">파일 준비 중</span>
        )}
      </section>

      {rest.length > 0 && (
        <ul className="divide-y divide-line border-y-2 border-t-ink border-b-line">
          {rest.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-4 py-4">
              <span className="min-w-0">
                <span className="block truncate font-medium">{b.title}</span>
                <span className="text-sm text-muted tabular-nums">{formatDateShort(b.date)}</span>
              </span>
              {b.fileUrl ? (
                <a href={b.fileUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded-full px-4 py-2 text-sm font-medium ring-1 ring-line hover:ring-ink/30">
                  보기 ↗
                </a>
              ) : (
                <span className="shrink-0 text-sm text-muted">준비 중</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
