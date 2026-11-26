import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui";
import { getNotice, getNotices } from "@/lib/data";
import { formatDate } from "@/lib/format";

export async function generateStaticParams() {
  const notices = await getNotices();
  return notices.map((n) => ({ id: n.id }));
}

export async function generateMetadata({ params }: PageProps<"/news/[id]">): Promise<Metadata> {
  const notice = await getNotice((await params).id);
  return { title: notice?.title ?? "공지사항" };
}

export default async function NoticePage({ params }: PageProps<"/news/[id]">) {
  const notice = await getNotice((await params).id);
  if (!notice) notFound();

  return (
    <Section>
      <article className="mx-auto max-w-3xl">
        <p className="text-sm text-muted">{formatDate(notice.date)}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{notice.title}</h1>
        <div className="mt-8 space-y-4 border-t border-line pt-8 text-lg leading-relaxed">
          {notice.content.split("\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Link href="/news" className="mt-12 inline-block text-sm text-muted hover:text-ink">
          ← 목록으로
        </Link>
      </article>
    </Section>
  );
}
