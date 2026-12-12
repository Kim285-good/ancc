import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeatureBanner } from "@/components/ui";
import { site } from "@/config/site";
import { getSermons } from "@/lib/data";
import { formatDate, formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "설교 다시보기" };

export default async function SermonsPage() {
  const sermons = await getSermons();
  const [latest, ...rest] = sermons;

  if (!latest) return <p className="rounded-3xl bg-surface p-10 text-center text-muted">등록된 설교가 없습니다.</p>;

  return (
    <div className="space-y-14">
      <Link href={`/sermons/${latest.id}`} className="group block">
        <FeatureBanner
          eyebrow={`Latest · ${latest.service}`}
          image={latest.youtubeId ? { src: `https://i.ytimg.com/vi/${latest.youtubeId}/hqdefault.jpg`, alt: "" } : undefined}
          title={latest.title}
        >
          <p>
            {formatDate(latest.date)} · {latest.scripture} · {latest.preacher}
          </p>
          <p className="pt-5 font-semibold text-white group-hover:underline">말씀 보기 →</p>
        </FeatureBanner>
      </Link>

      {rest.length > 0 && (
        <ul className="grid gap-6 sm:grid-cols-2">
          {rest.map((s) => (
            <li key={s.id}>
              <Link href={`/sermons/${s.id}`} className="group block h-full overflow-hidden rounded-2xl ring-1 ring-line transition hover:shadow-md">
                <div className="relative aspect-video bg-gradient-to-br from-accent to-ink">
                  {s.youtubeId && (
                    <Image src={`https://i.ytimg.com/vi/${s.youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 640px) 40vw, 100vw" className="object-cover" />
                  )}
                  <span className="absolute top-4 left-4 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">{s.service}</span>
                </div>
                <div className="p-5">
                  <p className="text-sm text-muted tabular-nums">{formatDateShort(s.date)}</p>
                  <p className="mt-1 line-clamp-2 text-lg font-bold group-hover:text-accent">{s.title}</p>
                  <p className="mt-2 text-sm text-muted">
                    {s.scripture} · {s.preacher}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {site.links.youtube && (
        <a href={site.links.youtube} target="_blank" rel="noreferrer" className="inline-block text-sm font-semibold text-accent hover:underline">
          유튜브 채널에서 더 보기 ↗
        </a>
      )}
    </div>
  );
}
