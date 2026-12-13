import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { HeroSlider } from "@/components/HeroSlider";
import { PhotoPlaceholder } from "@/components/ui";
import { site, worship } from "@/config/site";
import { getAlbums, getFeaturePhotos, getNotices, getSermons, getSiteSettings } from "@/lib/data";
import { getSermonLinkPreview, type SermonLinkPreview } from "@/lib/youtube";
import { formatDate, formatDateShort } from "@/lib/format";

/**
 * 홈 화면 (DESIGN-apple.md: 밝은 타일 ↔ 어두운 타일이 번갈아 나오고, 색이 바뀌는 것 자체가 구분선)
 * 0. 사진 슬라이드 + 표어          (사진)
 * 1. 처음 오셨나요?                 (흰색)
 * 2. 주일 말씀 (설교가 있을 때)     (어두운 타일)
 * 3. 이번 주 소식                   (파치먼트)
 * 4. 사진첩                         (흰색)
 * 5. 예배 안내                      (어두운 타일)
 */
export default async function HomePage() {
  const [sermons, notices, albums, slides, settings] = await Promise.all([
    getSermons(4),
    getNotices(5),
    getAlbums(3),
    getFeaturePhotos(),
    getSiteSettings(),
  ]);
  const sermonLink = await getSermonLinkPreview(settings.sermonsUrl);
  const [latest, ...recentSermons] = sermons;

  return (
    <>
      <HeroSlider slides={slides} eyebrow={`${site.motto.year} 표어`} title={site.motto.text} verse={site.motto.verse} />

      {/* 설교 다시보기 (관리자 설정의 설교 링크) */}
      {sermonLink && <SermonLinkCard link={sermonLink} />}

      {/* 1. 처음 오셨나요? */}
      <Tile title="처음 오셨나요?" tagline="열방교회에 오신 것을 환영합니다.">
        <ul className="grid gap-5 sm:grid-cols-3">
          {[
            { href: "/about", title: "교회 소개", sub: "비전 · 연혁 · 섬기는 분들" },
            { href: "/worship", title: "예배 시간", sub: `주일오전예배 ${worship[0].services[0].time.replace("주일 ", "")}` },
            { href: "/worship/location", title: "오시는 길", sub: "용인시 수지구 신봉동" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group block h-full rounded-2xl border border-line bg-white p-6 text-left">
                <p className="text-[21px] font-semibold">{l.title}</p>
                <p className="mt-1 text-muted">{l.sub}</p>
                <p className="mt-6 text-accent group-hover:underline">자세히 보기 ›</p>
              </Link>
            </li>
          ))}
        </ul>
      </Tile>

      {/* 2. 주일 말씀 */}
      {latest && (
        <Tile tone="dark" eyebrow="주일 말씀" title={latest.title} tagline={`${latest.scripture} · ${latest.preacher}`}>
          <div className="mx-auto max-w-4xl">
            <div className="flex justify-center gap-3">
              <Pill href={`/sermons/${latest.id}`}>말씀 보기</Pill>
              <Pill href="/sermons" variant="secondary" dark>
                주일 설교
              </Pill>
            </div>
            <Link href={`/sermons/${latest.id}`} className="group relative mt-12 block aspect-video overflow-hidden rounded-2xl bg-tile-2">
              {latest.youtubeId && (
                <Image src={`https://i.ytimg.com/vi/${latest.youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 56rem, 100vw" className="object-cover" />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-[#d2d2d7]/65 text-ink backdrop-blur-md transition group-hover:scale-105 md:size-20">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                </span>
              </span>
              <span className="sr-only">{latest.title} 설교 보기</span>
            </Link>
            <p className="mt-6 text-center text-sm text-white/60">
              {formatDate(latest.date)} · {latest.service}
            </p>
            {recentSermons.length > 0 && (
              <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3">
                {recentSermons.map((s) => (
                  <li key={s.id} className="bg-tile">
                    <Link href={`/sermons/${s.id}`} className="group block h-full p-6">
                      <p className="text-xs text-white/50">
                        {formatDateShort(s.date)} · {s.service}
                      </p>
                      <p className="mt-2 line-clamp-2 font-semibold group-hover:text-accent-on-dark">{s.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Tile>
      )}

      {/* 3. 이번 주 소식 */}
      <Tile tone="parchment" title="이번 주 소식" tagline="교회 소식과 공지사항을 확인하세요." href="/news" linkLabel="공지사항 전체보기">
        <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white px-6 py-2 text-left">
          {notices.length === 0 ? (
            <p className="py-6 text-muted">등록된 소식이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-line">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link href={`/news/${n.id}`} className="group flex items-center gap-4 py-4">
                    {n.pinned && <span className="shrink-0 text-sm font-semibold">중요</span>}
                    <span className="min-w-0 flex-1 truncate group-hover:text-accent">{n.title}</span>
                    <span className="shrink-0 text-sm text-muted tabular-nums">{formatDateShort(n.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Tile>

      {/* 4. 사진첩 */}
      <Tile title="사진첩" tagline="예배와 모임, 행사의 순간들." href="/news/gallery" linkLabel="사진첩 전체보기">
        {albums.length === 0 ? (
          <p className="rounded-2xl bg-surface p-10 text-muted">등록된 사진이 없습니다.</p>
        ) : (
          <ul className="grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a) => {
              const cover = a.photos[0];
              return (
                <li key={a.id}>
                  <Link href={`/news/gallery/${a.id}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
                      {cover ? (
                        <ViewTransition name={`album-${a.id}`} share="photo-morph" default="none">
                          <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                        </ViewTransition>
                      ) : (
                        <PhotoPlaceholder label={a.title} />
                      )}
                    </div>
                    <p className="mt-4 text-[17px] font-semibold group-hover:text-accent">{a.title}</p>
                    <p className="text-sm text-muted">
                      {formatDateShort(a.date)} · 사진 {a.photos.length}장
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Tile>

      {/* 5. 예배 안내 */}
      <Tile tone="dark" title="예배 안내" tagline="모일 때마다 예배와 기도, 찬양으로." href="/worship" linkLabel="예배 안내 자세히">
        <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 text-left lg:grid-cols-2">
          {worship.map((group) => (
            <div key={group.group} className="bg-tile p-6 md:p-8">
              <h3 className="text-[21px] font-semibold">{group.group}</h3>
              <ul className="mt-4 divide-y divide-white/10">
                {group.services.map((s) => (
                  <li key={s.name} className="flex items-center gap-4 py-3.5">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{s.name}</span>
                      <span className="block text-sm text-white/60">
                        {s.place}
                        {s.note && ` · ${s.note}`}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-white/90">{s.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <p className="text-white/80">
            {site.contact.address} {site.contact.addressDetail}
          </p>
          <div className="mt-5 flex justify-center">
            <Pill href="/worship/location">오시는 길</Pill>
          </div>
        </div>
      </Tile>
    </>
  );
}

// ── 홈 화면 전용 조각 ──────────────────────────────────

/** 가장자리까지 꽉 찬 타일. 가운데 정렬: (머리말) → 제목 40px → 부제 → (전체보기 링크) → 내용 */
function Tile({
  tone = "light",
  eyebrow,
  title,
  tagline,
  href,
  linkLabel = "전체보기",
  children,
}: {
  tone?: "light" | "parchment" | "dark";
  eyebrow?: string;
  title: string;
  tagline?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}) {
  const dark = tone === "dark";
  const bg = { light: "bg-white", parchment: "bg-surface", dark: "bg-tile text-white" }[tone];
  return (
    <section className={`py-12 md:py-20 ${bg}`}>
      <div className="container-page text-center">
        {eyebrow && <p className={`text-[17px] font-semibold ${dark ? "text-white/70" : "text-muted"}`}>{eyebrow}</p>}
        <h2 className="mx-auto mt-2 max-w-3xl text-[32px] leading-[1.1] font-semibold md:text-[40px]">{title}</h2>
        {tagline && <p className={`mt-3 text-[19px] md:text-[21px] ${dark ? "text-white/70" : "text-muted"}`}>{tagline}</p>}
        {href && (
          <Link href={href} className={`mt-4 inline-block hover:underline ${dark ? "text-accent-on-dark" : "text-accent"}`}>
            {linkLabel} ›
          </Link>
        )}
        <div className="mt-10 md:mt-12">{children}</div>
      </div>
    </section>
  );
}

/** 파란 pill 버튼 (기본) / 테두리만 있는 pill (보조) */
function Pill({ href, children, variant = "primary", dark }: { href: string; children: ReactNode; variant?: "primary" | "secondary"; dark?: boolean }) {
  const cls =
    variant === "primary"
      ? "bg-accent text-white hover:bg-accent-focus"
      : dark
        ? "border border-accent-on-dark text-accent-on-dark hover:bg-white/5"
        : "border border-accent text-accent hover:bg-accent-soft";
  return (
    <Link href={href} className={`inline-block rounded-full px-[22px] py-[11px] text-[17px] ${cls}`}>
      {children}
    </Link>
  );
}

/** 사진 바로 아래: 관리자가 올린 설교 다시보기 영상 (썸네일 + 제목), 누르면 유튜브 새 창 */
function SermonLinkCard({ link }: { link: SermonLinkPreview }) {
  return (
    <section className="container-page pt-6 md:pt-8">
      <a href={link.url} target="_blank" rel="noreferrer" className="group grid items-center gap-6 rounded-2xl bg-surface p-4 sm:grid-cols-[minmax(0,22rem)_1fr] md:gap-10 md:p-5">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-tile">
          <Image src={link.thumbnail} alt="" fill sizes="(min-width: 640px) 22rem, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-[#d2d2d7]/65 text-ink backdrop-blur-md transition group-hover:scale-105">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
          </span>
        </div>
        <div className="px-1 pb-2 sm:pb-0">
          <p className="text-[17px] font-semibold text-muted">설교 다시보기</p>
          <p className="mt-2 text-[24px] leading-[1.25] font-semibold md:text-[28px]">{link.title}</p>
          {link.author && <p className="mt-2 text-sm text-muted">{link.author}</p>}
          <p className="mt-5 text-accent group-hover:underline">유튜브에서 보기 ↗</p>
          <span className="sr-only">(새 창)</span>
        </div>
      </a>
    </section>
  );
}
