import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui";
import { site, worship } from "@/config/site";
import { getBulletins, getNotices, getSermons } from "@/lib/data";
import { formatDate, formatDateShort } from "@/lib/format";

export default async function HomePage() {
  const [sermons, notices, bulletins] = await Promise.all([getSermons(4), getNotices(5), getBulletins(1)]);
  const [latest, ...recentSermons] = sermons;
  const sundayServices = worship[0].services.slice(0, 3);
  const latestBulletin = bulletins[0];

  return (
    <>
      {/* 메인 비주얼 */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {site.heroImage && (
          <>
            <Image src={site.heroImage} alt="" fill priority className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-black/50" />
          </>
        )}
        <div className="container-page flex min-h-[70vh] flex-col justify-center py-24">
          <p className="text-sm font-semibold tracking-[0.25em] text-white/70 uppercase">{site.nameEn}</p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight font-bold tracking-tight md:text-6xl">{site.slogan}</h1>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/worship" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90">
              예배 안내
            </Link>
            <Link href="/worship#location" className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10">
              오시는 길
            </Link>
          </div>
        </div>
      </section>

      {/* 예배 시간 */}
      <section className="border-b border-line">
        <div className="container-page grid gap-px bg-line sm:grid-cols-3">
          {sundayServices.map((s) => (
            <div key={s.name} className="bg-white py-8 sm:px-8 sm:first:pl-0">
              <p className="text-sm text-muted">{s.name}</p>
              <p className="mt-1 text-2xl font-bold">{s.time}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 최근 설교 */}
      {latest && (
        <Section>
          <SectionHeading title="최근 설교" href="/sermons" />
          <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
            <Link href={`/sermons/${latest.id}`} className="group rounded-3xl bg-surface p-8 md:p-10">
              <p className="text-sm font-medium text-accent">
                {formatDate(latest.date)} · {latest.service}
              </p>
              <h3 className="mt-3 text-3xl font-bold tracking-tight group-hover:underline md:text-4xl">{latest.title}</h3>
              <p className="mt-3 text-muted">
                {latest.scripture} · {latest.preacher}
              </p>
              {latest.summary && <p className="mt-6 leading-relaxed">{latest.summary}</p>}
            </Link>
            <ul className="divide-y divide-line">
              {recentSermons.map((s) => (
                <li key={s.id}>
                  <Link href={`/sermons/${s.id}`} className="group block py-5 first:pt-0">
                    <p className="text-sm text-muted">{formatDateShort(s.date)}</p>
                    <p className="mt-1 text-lg font-semibold group-hover:underline">{s.title}</p>
                    <p className="mt-1 text-sm text-muted">{s.scripture}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* 교회 소식 */}
      <Section className="bg-surface">
        <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <SectionHeading title="교회 소식" href="/news" />
            <ul className="divide-y divide-line border-y border-line">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link href={`/news/${n.id}`} className="group flex items-center justify-between gap-4 py-4">
                    <span className="flex min-w-0 items-center gap-2">
                      {n.pinned && <span className="shrink-0 rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-white">공지</span>}
                      <span className="truncate font-medium group-hover:underline">{n.title}</span>
                    </span>
                    <span className="shrink-0 text-sm text-muted">{formatDateShort(n.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            {latestBulletin && (
              <Link href="/news/bulletins" className="group rounded-2xl bg-white p-6">
                <p className="text-sm text-muted">이번 주 주보</p>
                <p className="mt-1 text-lg font-semibold group-hover:underline">{latestBulletin.title}</p>
              </Link>
            )}
            <Link href="/news/gallery" className="group rounded-2xl bg-white p-6">
              <p className="text-sm text-muted">교회 사진</p>
              <p className="mt-1 text-lg font-semibold group-hover:underline">사진첩 보기</p>
            </Link>
          </div>
        </div>
      </Section>

      {/* 처음 오신 분 / 오시는 길 */}
      <Section>
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-accent p-10 text-white md:flex-row md:items-center md:p-14">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">처음 오셨나요? 환영합니다</h2>
            <p className="mt-2 text-white/80">
              {site.contact.address} {site.contact.addressDetail}
            </p>
          </div>
          <Link href="/worship#location" className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-accent hover:bg-white/90">
            오시는 길 보기
          </Link>
        </div>
      </Section>
    </>
  );
}
