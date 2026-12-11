import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PhotoPlaceholder } from "@/components/ui";
import { site, worship } from "@/config/site";
import { getAlbums, getBulletins, getNotices, getSermons } from "@/lib/data";
import { formatDate, formatDateShort } from "@/lib/format";

/**
 * 홈 화면
 * 1. 주일 말씀        SUNDAY MESSAGE
 * 2. 바로가기         QUICK ACCESS
 * 3. 이번 주 소식     THIS WEEK
 * 4. 사진으로 보는 한 주 A WEEK IN PHOTOS
 * 5. 예배 안내        YOU ARE WELCOME
 */
export default async function HomePage() {
  const [sermons, notices, bulletins, albums] = await Promise.all([getSermons(4), getNotices(6), getBulletins(1), getAlbums(3)]);
  const [latest, ...recentSermons] = sermons;
  const bulletin = bulletins[0];

  return (
    <>
      {/* 1. 주일 말씀 */}
      <section className="bg-ink text-white">
        <div className="container-page py-14 md:py-20">
          <Eyebrow tone="dark">{latest ? "Sunday Message" : site.nameEn}</Eyebrow>
          {latest ? (
            <div className="mt-6 grid items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-14">
              <Link href={`/sermons/${latest.id}`} className="group relative block aspect-video overflow-hidden rounded-2xl bg-white/5">
                {latest.youtubeId ? (
                  <Image
                    src={`https://i.ytimg.com/vi/${latest.youtubeId}/hqdefault.jpg`}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover opacity-80 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-accent to-ink" />
                )}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg transition group-hover:scale-110 md:size-20">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </span>
                <span className="sr-only">{latest.title} 설교 보기</span>
              </Link>

              <div>
                <p className="text-sm text-white/60">
                  {formatDate(latest.date)} · {latest.service}
                </p>
                <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight md:text-4xl">{latest.title}</h1>
                <p className="mt-3 text-white/70">
                  {latest.scripture} <span className="mx-1 text-white/30">|</span> {latest.preacher}
                </p>
                {latest.summary && <p className="mt-5 line-clamp-3 leading-relaxed text-white/80">{latest.summary}</p>}
                <Link
                  href={`/sermons/${latest.id}`}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90"
                >
                  말씀 듣기 →
                </Link>

                {recentSermons.length > 0 && (
                  <ul className="mt-10 divide-y divide-white/10 border-t border-white/10">
                    {recentSermons.map((s) => (
                      <li key={s.id}>
                        <Link href={`/sermons/${s.id}`} className="group flex items-baseline justify-between gap-4 py-3.5">
                          <span className="truncate text-[15px] text-white/85 group-hover:text-white group-hover:underline">{s.title}</span>
                          <span className="shrink-0 text-xs text-white/50">{formatDateShort(s.date)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            // 아직 설교가 없을 때: 교회 소개
            <div className="mt-6 py-8 md:py-16">
              <h1 className="max-w-3xl text-4xl leading-tight font-bold tracking-tight md:text-6xl">{site.slogan}</h1>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/worship" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90">
                  예배 안내
                </Link>
                <Link href="/about" className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10">
                  교회 소개
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. 바로가기 */}
      <HomeSection
        eyebrow="Quick Access"
        title="바로가기"
        description="새가족 안내 · 자주 찾는 메뉴"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-accent p-8 text-white md:p-10">
            <Eyebrow tone="dark">Welcome</Eyebrow>
            <h3 className="mt-2 text-2xl font-bold">처음 오셨나요?</h3>
            <ol className="mt-6 divide-y divide-white/15 border-t border-white/15">
              <NumberedLink n={1} href="/about" title="교회 소개" sub="교회 소개 · 비전 · 섬기는 분들" tone="dark" />
              <NumberedLink n={2} href="/worship#schedule" title="예배 시간" sub="주일 · 주중" tone="dark" />
              <NumberedLink n={3} href="/worship#location" title="오시는 길" sub="위치 · 교통 · 주차" tone="dark" />
            </ol>
          </div>
          <div className="rounded-3xl border border-line p-8 md:p-10">
            <Eyebrow>Shortcuts</Eyebrow>
            <h3 className="mt-2 text-2xl font-bold">자주 찾는 메뉴</h3>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {[
                { href: "/sermons", title: "설교 다시보기", sub: "주일 설교 영상" },
                { href: "/news/bulletins", title: "주보", sub: "금주의 주보" },
                { href: "/news", title: "공지사항", sub: "교회 알림" },
                { href: "/news/gallery", title: "사진첩", sub: "예배 · 행사 사진" },
                ...(site.links.youtube ? [{ href: site.links.youtube, title: "유튜브 채널", sub: "예배 영상", external: true }] : []),
                ...(site.links.kakao ? [{ href: site.links.kakao, title: "카카오톡 채널", sub: "문의", external: true }] : []),
              ].map((l) => (
                <li key={l.href} className="border-b border-line">
                  <ShortcutLink {...l} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </HomeSection>

      {/* 3. 이번 주 소식 */}
      <HomeSection
        className="bg-surface"
        eyebrow="This Week"
        title="이번 주 소식"
        description="주보 · 공지사항"
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,17rem)_1fr]">
          <Link href="/news/bulletins" className="group flex min-h-56 flex-col justify-between gap-8 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-line transition hover:shadow-md md:min-h-80">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">Weekly Bulletin</p>
              <p className="mt-3 text-xl font-bold">금주의 주보</p>
            </div>
            <div>
              <p className="text-4xl font-bold tracking-tight tabular-nums">{bulletin ? formatDateShort(bulletin.date).slice(5) : "—"}</p>
              <p className="mt-1 text-sm text-muted">{bulletin?.title ?? "등록된 주보가 없습니다"}</p>
              <p className="mt-6 text-sm font-semibold text-accent group-hover:underline">주보 보기 →</p>
            </div>
          </Link>

          <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-line md:p-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">교회 소식</h3>
              <Link href="/news" className="text-sm font-medium text-muted hover:text-ink">
                전체보기 →
              </Link>
            </div>
            {notices.length === 0 ? (
              <p className="mt-6 text-muted">등록된 소식이 없습니다.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {notices.map((n) => (
                  <li key={n.id}>
                    <Link href={`/news/${n.id}`} className="group flex items-center gap-4 py-3.5">
                      <span
                        className={`w-12 shrink-0 text-xs font-semibold ${n.pinned ? "text-accent" : "text-muted"}`}
                      >
                        {n.pinned ? "중요" : "공지"}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium group-hover:underline">{n.title}</span>
                      <span className="shrink-0 text-sm text-muted tabular-nums">{formatDateShort(n.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </HomeSection>

      {/* 4. 사진으로 보는 한 주 */}
      <HomeSection
        eyebrow="A Week in Photos"
        title="사진첩"
        description="예배 · 모임 · 행사"
        href="/news/gallery"
      >
        {albums.length === 0 ? (
          <p className="rounded-3xl bg-surface p-10 text-center text-muted">등록된 사진이 없습니다.</p>
        ) : (
          <ul className={`grid gap-6 ${albums.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
            {albums.map((a, idx) => {
              const cover = a.photos[0];
              // 3개일 때만 첫 사진첩을 크게 보여줍니다 (2개 이하면 같은 크기)
              const i = albums.length >= 3 ? idx : 1;
              return (
                <li key={a.id} className={i === 0 ? "md:col-span-2 md:row-span-2" : ""}>
                  <Link href={`/news/gallery/${a.id}`} className="group relative block h-full min-h-60 overflow-hidden rounded-3xl">
                    <div className={`relative ${i === 0 ? "aspect-[4/3] md:aspect-auto md:h-full" : "aspect-[4/3]"}`}>
                      {cover ? (
                        <Image
                          src={cover.src}
                          alt={cover.alt}
                          fill
                          sizes={i === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <PhotoPlaceholder label={a.title} />
                      )}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-16 text-white">
                      <p className="text-xs text-white/70">
                        {formatDateShort(a.date)} · 사진 {a.photos.length}장
                      </p>
                      <p className={`mt-1 font-bold ${i === 0 ? "text-2xl" : "text-lg"}`}>{a.title}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </HomeSection>

      {/* 5. 예배 안내 */}
      <HomeSection
        className="bg-surface"
        eyebrow="You Are Welcome"
        title="예배 안내"
        description="예배 · 모임 · 오시는 길"
        href="/worship"
        linkLabel="예배 안내 자세히"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          {worship.map((group, gi) => (
            <div key={group.group} className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-line md:p-8">
              <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">{gi === 0 ? "Worship" : "Groups"}</p>
              <h3 className="mt-1 text-xl font-bold">{group.group}</h3>
              <ol className="mt-5 divide-y divide-line border-t border-line">
                {group.services.map((s, i) => (
                  <li key={s.name} className="flex items-center gap-4 py-3.5">
                    <span className="w-6 text-xs font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{s.name}</span>
                      <span className="block text-sm text-muted">
                        {s.place}
                        {s.note && ` · ${s.note}`}
                      </span>
                    </span>
                    <span className="shrink-0 font-bold tabular-nums">{s.time}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-7 text-white md:flex-row md:items-center md:p-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">Location</p>
            <p className="mt-1 text-lg font-semibold">
              {site.contact.address} {site.contact.addressDetail}
            </p>
          </div>
          <Link href="/worship#location" className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90">
            오시는 길 →
          </Link>
        </div>
      </HomeSection>
    </>
  );
}

// ── 홈 화면 전용 조각 ──────────────────────────────────

function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p className={`text-xs font-semibold tracking-[0.25em] uppercase ${tone === "dark" ? "text-white/60" : "text-accent"}`}>
      {children}
    </p>
  );
}

/** 영문 머리말 + 한글 제목 + 한 줄 설명 + (전체보기) */
function HomeSection({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "전체보기",
  className = "",
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`py-16 md:py-24 ${className}`}>
      <div className="container-page">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
            {description && <p className="mt-3 text-muted">{description}</p>}
          </div>
          {href && (
            <Link href={href} className="shrink-0 text-sm font-semibold text-ink hover:text-accent">
              {linkLabel} →
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

function NumberedLink({ n, href, title, sub, tone }: { n: number; href: string; title: string; sub: string; tone: "light" | "dark" }) {
  const muted = tone === "dark" ? "text-white/60" : "text-muted";
  return (
    <li>
      <Link href={href} className="group flex items-center gap-5 py-4">
        <span className={`text-sm font-semibold tabular-nums ${muted}`}>{String(n).padStart(2, "0")}</span>
        <span className="flex-1">
          <span className="block text-lg font-semibold group-hover:underline">{title}</span>
          <span className={`block text-sm ${muted}`}>{sub}</span>
        </span>
        <span aria-hidden className="transition group-hover:translate-x-1">
          →
        </span>
      </Link>
    </li>
  );
}

function ShortcutLink({ href, title, sub, external }: { href: string; title: string; sub: string; external?: boolean }) {
  const content = (
    <>
      <span className="flex-1">
        <span className="block font-semibold group-hover:text-accent">{title}</span>
        <span className="block text-sm text-muted">{sub}</span>
      </span>
      <span aria-hidden className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent">
        {external ? "↗" : "→"}
      </span>
    </>
  );
  const className = "group flex items-center gap-4 py-4";
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
