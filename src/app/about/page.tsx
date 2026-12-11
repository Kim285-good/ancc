import Image from "next/image";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui";
import { affiliates, people, site } from "@/config/site";

export const metadata: Metadata = { title: "교회소개" };

const values = [
  { title: "하나님 중심", desc: "모일 때마다 예배와 기도, 찬양을 통해 하나님의 임재를 경험합니다." },
  { title: "성경 중심", desc: "순교정신과 개혁주의 신학 위에서 말씀에 삶을 세웁니다." },
  { title: "교회 중심", desc: "삼대(3代)가 행복한 가족 공동체로 그리스도의 몸을 세워갑니다." },
];

const history = [
  { year: String(site.foundedYear), event: `${site.name} 설립 (${site.denomination} 교단)` },
  { year: String(site.motto.year), event: `표어 “${site.motto.text}” (${site.motto.verse})` },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="교회소개"
        description={`${site.motto.year} 표어 “${site.motto.text}” (${site.motto.verse})`}
      />

      <Section id="greeting">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-2xl font-bold">교회 소개</h2>
            <Image src={site.logo} alt={`${site.name} 로고`} width={1134} height={567} className="mt-6 w-full max-w-xs" />
          </div>
          <div className="space-y-5 text-lg leading-relaxed">
            {site.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="pt-4 font-semibold">
              {site.name} {site.pastor.title} {site.pastor.name}
            </p>
          </div>
        </div>
      </Section>

      <Section className="bg-surface" id="vision">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-bold">비전</h2>
          <div>
            <p className="text-sm font-semibold text-accent">{site.motto.year} 표어</p>
            <p className="mt-2 text-2xl leading-snug font-bold md:text-3xl">“{site.motto.text}”</p>
            <p className="mt-2 text-muted">{site.motto.verse}</p>
            <p className="mt-6 text-lg leading-relaxed">
              열방을 가슴에 품고 모든 족속으로 제자를 삼아 그리스도의 몸을 세워가는 거룩한 공동체
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {values.map((v) => (
                <div key={v.title} className="rounded-2xl bg-white p-6">
                  <p className="text-lg font-bold text-accent">{v.title}</p>
                  <p className="mt-2 text-muted">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="history">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-bold">연혁</h2>
          <ol className="border-l border-line">
            {history.map((h) => (
              <li key={h.year} className="relative pb-8 pl-8 last:pb-0">
                <span className="absolute top-2 -left-[5px] h-2.5 w-2.5 rounded-full bg-accent" />
                <p className="font-bold">{h.year}</p>
                <p className="mt-1 text-muted">{h.event}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="bg-surface" id="people">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-bold">섬기는 분들</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {people.map((p) => (
              <li key={p.role} className="rounded-2xl bg-white p-6 text-center">
                <p className="text-sm text-muted">{p.role}</p>
                <p className="mt-1 text-lg font-semibold">{p.names.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="affiliates">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-bold">부설기관</h2>
          <ul className="grid gap-4">
            {affiliates.map((a) => (
              <li key={a.name} className="rounded-2xl border border-line p-6 md:p-8">
                <p className="text-xl font-bold">{a.name}</p>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">{a.nameEn}</p>
                <p className="mt-4 font-semibold text-accent">{a.note}</p>
                <p className="mt-1 text-muted">
                  {a.phones.map((tel, i) => (
                    <span key={tel}>
                      {i > 0 && <span className="mx-2 text-line">|</span>}
                      <a href={`tel:${tel}`} className="hover:text-ink">
                        {tel}
                      </a>
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
