import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { HeroSlider } from "@/components/HeroSlider";
import { SermonThumbnail } from "@/components/SermonThumbnail";
import { PhotoPlaceholder } from "@/components/ui";
import { site, worship } from "@/config/site";
import { getAlbums, getFeaturePhotos, getNotices } from "@/lib/data";
import { getSermonLinks, type SermonLinkPreview } from "@/lib/youtube";
import { formatDateShort } from "@/lib/format";

/**
 * 홈 화면 (DESIGN-apple.md: 밝은 타일 ↔ 어두운 타일이 번갈아 나오고, 색이 바뀌는 것 자체가 구분선)
 * 0. 사진 슬라이드 + 표어, 주일오전예배 설교 (링크가 있을 때)
 * 1. 처음 오셨나요?                 (흰색)
 * 2. 이번 주 소식                   (파치먼트)
 * 3. 사진첩                         (흰색)
 * 4. 예배 안내                      (어두운 타일)
 */
export default async function HomePage() {
  const [notices, albums, slides, sermonLinks] = await Promise.all([
    getNotices(5),
    getAlbums(3),
    getFeaturePhotos(),
    getSermonLinks(),
  ]);
  // 메인 화면에는 주일오전예배 설교만 보여줍니다. (다른 예배는 설교 다시보기 페이지에서)
  const sundayLink = sermonLinks.find((l) => l.key === "sundayMorning");

  return (
    <>
      <HeroSlider slides={slides} eyebrow={`${site.motto.year} 표어`} title={site.motto.text} verse={site.motto.verse} />

      {/* 설교 다시보기 (관리자 설정의 주일오전예배 링크) */}
      {sundayLink && <SundaySermon {...sundayLink} />}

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

      {/* 2. 이번 주 소식 */}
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

      {/* 3. 사진첩 */}
      <Tile title="사진첩" tagline="예배와 모임, 행사의 순간들." href="/news/gallery" linkLabel="사진첩 전체보기">
        {albums.length === 0 ? (
          <p className="rounded-2xl bg-surface p-10 text-muted">등록된 사진이 없습니다.</p>
        ) : (
          <ul className={`grid gap-5 text-left ${albums.length > 1 ? "md:grid-cols-3" : ""}`}>
            {/* 최근 사진첩은 크게, 나머지는 옆에 작게 */}
            {albums.map((a, i) => {
              const cover = a.photos[0];
              return (
                <li key={a.id} className={i === 0 && albums.length > 1 ? `md:col-span-2 ${albums.length > 2 ? "md:row-span-2" : ""}` : ""}>
                  <Link href={`/news/gallery/${a.id}`} className="group flex h-full flex-col">
                    <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface ${i === 0 || albums.length === 2 ? "md:aspect-auto md:min-h-[24rem] md:flex-1" : ""}`}>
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

      {/* 4. 예배 안내 */}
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

/** 사진 바로 아래: 주일오전예배 영상 썸네일(누르면 유튜브 새 창) + 영상 제목(유튜브에서 가져옴) + 성경봉독 · 설교자(관리자 입력) */
function SundaySermon({ label, link, detail }: { label: string; link: SermonLinkPreview; detail: string }) {
  return (
    <section className="container-page pt-6 md:pt-8">
      <div className="grid items-center gap-5 rounded-2xl bg-surface p-4 sm:grid-cols-[minmax(0,22rem)_1fr] md:gap-10 md:p-5">
        <SermonThumbnail label={label} link={link} sizes="(min-width: 640px) 22rem, 100vw" />
        <div className="px-1 pb-2 sm:pb-0">
          <p className="text-[17px] font-semibold text-muted">설교 다시보기 · {label}</p>
          {link.title && <h2 className="mt-2 text-[24px] leading-[1.25] font-semibold md:text-[28px]">{link.title}</h2>}
          {detail && <p className="mt-3 text-muted">{detail}</p>}
        </div>
      </div>
    </section>
  );
}
