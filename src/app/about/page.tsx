import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "교회소개" };

// TODO: 실제 내용으로 교체하세요.
const greeting = [
  `${site.name} 홈페이지를 찾아주신 여러분을 주님의 이름으로 환영합니다.`,
  "우리 교회는 말씀 위에 바로 서서, 하나님을 예배하고 이웃을 섬기는 공동체가 되기를 소망합니다. 처음 오신 분도, 오랜 신앙생활을 하신 분도 함께 편안히 머물 수 있는 교회가 되겠습니다.",
  "이곳에서 하나님의 사랑을 경험하시고, 함께 믿음의 길을 걸어가기를 기도합니다.",
];

const values = [
  { title: "예배", desc: "하나님을 높이는 살아 있는 예배를 드립니다." },
  { title: "말씀", desc: "말씀 위에 삶을 세우고 함께 자라갑니다." },
  { title: "섬김", desc: "지역과 이웃을 사랑으로 섬깁니다." },
];

const history = [
  { year: "2000", event: `${site.name} 창립 예배` },
  { year: "2008", event: "현 위치로 예배당 이전" },
  { year: "2015", event: "교육관 증축" },
  { year: "2020", event: `${site.pastor.name} ${site.pastor.title} 부임` },
];

const staff = [
  { role: site.pastor.title, name: site.pastor.name },
  { role: "부목사", name: "김○○" },
  { role: "교육전도사", name: "이○○" },
  { role: "사무간사", name: "박○○" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title="교회소개" description={site.slogan} />

      <Section id="greeting">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-bold">인사말</h2>
          <div className="space-y-5 text-lg leading-relaxed">
            {greeting.map((p) => (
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
            <p className="text-2xl leading-snug font-bold md:text-3xl">“{site.slogan}”</p>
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
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {staff.map((s) => (
              <li key={s.role} className="rounded-2xl bg-white p-6 text-center">
                <p className="text-sm text-muted">{s.role}</p>
                <p className="mt-1 text-lg font-semibold">{s.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
