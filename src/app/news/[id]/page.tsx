import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNotice, getNotices, staticIdParams } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { sanitizeRichText } from "@/lib/rich-text";

export async function generateStaticParams() {
  return staticIdParams(await getNotices());
}

export async function generateMetadata({ params }: PageProps<"/news/[id]">): Promise<Metadata> {
  const notice = await getNotice((await params).id);
  return { title: notice?.title ?? "공지사항" };
}

export default async function NoticePage({ params }: PageProps<"/news/[id]">) {
  const notice = await getNotice((await params).id);
  if (!notice) notFound();

  return (
    <article className="max-w-3xl">
        <p className="text-sm text-muted">{formatDate(notice.date)}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">{notice.title}</h2>
        {notice.format === "html" ? (
          // 관리자 편집기로 쓴 서식 있는 글: 허용한 서식·사진만 남기고 보여줍니다.
          <div className="rich-content mt-8 border-t border-line pt-8" dangerouslySetInnerHTML={{ __html: sanitizeRichText(notice.content) }} />
        ) : (
          <div className="mt-8 space-y-4 border-t border-line pt-8 text-lg leading-relaxed">
            {notice.content.split("\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
        <Link href="/news" className="mt-12 inline-block rounded-full px-5 py-2.5 text-sm font-normal ring-1 ring-line hover:ring-ink/30">
          ← 목록으로
        </Link>
    </article>
  );
}
