import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { YouTubeEmbed } from "@/components/ui";
import { sermonServiceKey } from "@/config/site";
import { getSermon, getSermons, staticIdParams } from "@/lib/data";
import { formatDate } from "@/lib/format";

export async function generateStaticParams() {
  return staticIdParams(await getSermons());
}

export async function generateMetadata({ params }: PageProps<"/sermons/[id]">): Promise<Metadata> {
  const sermon = await getSermon((await params).id);
  return { title: sermon?.title ?? "설교" };
}

export default async function SermonPage({ params }: PageProps<"/sermons/[id]">) {
  const sermon = await getSermon((await params).id);
  if (!sermon) notFound();

  return (
    <article className="max-w-3xl">
      <div>
        <p className="text-sm text-muted">
          {formatDate(sermon.date)} · {sermon.service}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">{sermon.title}</h2>
        <p className="mt-3 text-muted">
          {sermon.scripture} · {sermon.preacher}
        </p>
        <div className="mt-10">
          <YouTubeEmbed id={sermon.youtubeId} title={sermon.title} />
        </div>
        {sermon.summary && (
          <div className="mt-10 space-y-5 text-lg leading-relaxed">
            {sermon.summary.split("\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
        <Link href={`/sermons?service=${sermonServiceKey(sermon.service)}`} className="mt-12 inline-block rounded-full px-5 py-2.5 text-sm font-normal ring-1 ring-line hover:ring-ink/30">
          ← 설교 목록
        </Link>
      </div>
    </article>
  );
}
