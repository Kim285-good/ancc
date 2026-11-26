import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/ui";
import { site } from "@/config/site";
import { getSermons } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "설교" };

export default async function SermonsPage() {
  const sermons = await getSermons();

  return (
    <>
      <PageHero eyebrow="Sermons" title="설교" description="주일 예배 말씀을 다시 듣고 묵상하세요." />
      <Section>
        {sermons.length === 0 ? (
          <p className="text-muted">등록된 설교가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {sermons.map((s) => (
              <li key={s.id}>
                <Link href={`/sermons/${s.id}`} className="group grid gap-1 py-6 md:grid-cols-[8rem_1fr_auto] md:items-center md:gap-6">
                  <span className="text-sm text-muted">{formatDateShort(s.date)}</span>
                  <span>
                    <span className="block text-lg font-semibold group-hover:underline">{s.title}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {s.scripture} · {s.service}
                    </span>
                  </span>
                  <span className="text-sm text-muted">{s.preacher}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {site.links.youtube && (
          <a href={site.links.youtube} target="_blank" rel="noreferrer" className="mt-8 inline-block text-sm font-medium text-accent hover:underline">
            유튜브 채널에서 더 보기 →
          </a>
        )}
      </Section>
    </>
  );
}
