import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section, YouTubeEmbed } from "@/components/ui";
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
    <Section>
      <div className="mx-auto max-w-3xl">
        <Link href="/sermons" className="text-sm text-muted hover:text-ink">
          ← 설교 목록
        </Link>
        <p className="mt-8 text-sm font-medium text-accent">
          {formatDate(sermon.date)} · {sermon.service}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{sermon.title}</h1>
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
      </div>
    </Section>
  );
}
