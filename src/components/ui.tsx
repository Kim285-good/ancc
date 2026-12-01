import Link from "next/link";
import type { ReactNode } from "react";

/** 하위 페이지 상단 제목 영역 */
export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <section className="border-b border-line bg-surface">
      <div className="container-page py-16 md:py-24">
        <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-lg text-muted">{description}</p>}
      </div>
    </section>
  );
}

/** 섹션 제목 + 우측 '더보기' 링크 */
export function SectionHeading({ title, href, linkLabel = "전체보기" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-medium text-muted hover:text-ink">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 md:scroll-mt-32 py-16 md:py-24 ${className}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

/** 유튜브 영상. youtubeId가 없으면 안내 박스 표시 */
export function YouTubeEmbed({ id, title }: { id?: string; title: string }) {
  if (!id) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl bg-surface text-muted">
        영상이 준비 중입니다
      </div>
    );
  }
  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-black">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

/** 사진이 아직 없을 때 쓰는 자리표시 */
export function PhotoPlaceholder({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-soft to-surface text-sm text-muted">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.8" />
        <path d="M21 16l-5-5-8 8" />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
