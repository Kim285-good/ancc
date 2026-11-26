import type { Metadata } from "next";
import { Section } from "@/components/ui";
import { getBulletins } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "주보" };

export default async function BulletinsPage() {
  const bulletins = await getBulletins();

  return (
    <Section>
      {bulletins.length === 0 ? (
        <p className="text-muted">등록된 주보가 없습니다.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {bulletins.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-4 py-5">
              <span>
                <span className="block text-lg font-medium">{b.title}</span>
                <span className="text-sm text-muted">{formatDateShort(b.date)}</span>
              </span>
              {b.fileUrl ? (
                <a
                  href={b.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink"
                >
                  주보 보기
                </a>
              ) : (
                <span className="shrink-0 text-sm text-muted">준비 중</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
