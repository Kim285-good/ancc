import Image from "next/image";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FeatureBanner, SubHeading } from "@/components/ui";
import { site } from "@/config/site";
import { getFeaturePhotos } from "@/lib/data";

export const metadata: Metadata = { title: "교회 소개" };

/** 주보의 교회 소개 문구에서 뽑은 다섯 가지 목적 (연한 색 → 진한 색) */
const purposes: { title: string; desc: string; icon: ReactNode }[] = [
  {
    title: "예배",
    desc: "모일 때마다 하나님의 임재를 경험합니다",
    icon: <path d="M12 3v6M9 6h6M5 21V11l7-4 7 4v10M9 21v-5h6v5" />,
  },
  {
    title: "기도",
    desc: "말씀과 기도로 하나님 앞에 섭니다",
    icon: <path d="M12 21c-3-2-6-5-6-9V5l3-2 3 4 3-4 3 2v7c0 4-3 7-6 9zM12 7v14" />,
  },
  {
    title: "찬양",
    desc: "구원의 기쁨을 찬양으로 올려드립니다",
    icon: <path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />,
  },
  {
    title: "가족 공동체",
    desc: "삼대(3代)가 행복한 가족 공동체를 이룹니다",
    icon: <path d="M7 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm10 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 2.5-5 5-5s5 2 5 5m0 0c0-3 2.5-5 5-5s5 2 5 5" />,
  },
  {
    title: "열방 선교",
    desc: "모든 족속으로 제자를 삼아 그리스도의 몸을 세웁니다",
    icon: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" />,
  },
];

const tones = ["bg-accent/55", "bg-accent/70", "bg-accent/85", "bg-accent", "bg-ink"];

const values = [
  { title: "하나님 중심", desc: "모일 때마다 예배와 기도, 찬양을 통해 하나님의 임재를 경험합니다." },
  { title: "성경 중심", desc: "순교정신과 개혁주의 신학 위에서 말씀에 삶을 세웁니다." },
  { title: "교회 중심", desc: "그리스도의 몸 된 교회를 함께 세워가는 공동체입니다." },
];

export default async function AboutPage() {
  const [photo] = await getFeaturePhotos();

  return (
    <div className="space-y-20">
      <FeatureBanner
        eyebrow="Our Vision"
        image={photo}
        title={
          <>
            열방을 가슴에 품고
            <br />
            그리스도의 몸을 세워가는 교회
          </>
        }
      >
        <p>{site.intro[0]}</p>
        <p>{site.intro[1]}</p>
      </FeatureBanner>

      <section>
        <SubHeading>우리의 목적</SubHeading>
        <ol className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {purposes.map((p, i) => (
            <li key={p.title} className="flex flex-col items-center text-center">
              <span
                className={`flex size-28 flex-col items-center justify-center gap-2 rounded-full text-white shadow-lg shadow-accent/20 md:size-32 ${tones[i]}`}
              >
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {p.icon}
                </svg>
                <span className="w-14 border-t border-white/40" />
                <span className="font-bold">{p.title}</span>
              </span>
              <p className="mt-4 max-w-[11rem] text-sm leading-relaxed text-muted">{p.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl bg-surface p-8 text-center md:p-12">
        <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">{site.motto.year} Motto</p>
        <p className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">“{site.motto.text}”</p>
        <p className="mt-3 text-muted">{site.motto.verse}</p>
      </section>

      <section>
        <SubHeading>우리가 추구하는 신앙</SubHeading>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {values.map((v, i) => (
            <div key={v.title} className="rounded-2xl p-6 ring-1 ring-line">
              <p className="text-sm font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-2 text-lg font-bold text-accent">{v.title}</p>
              <p className="mt-2 text-muted">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-10 md:grid-cols-[2fr_1fr]">
        <div>
          <SubHeading>{site.name}는</SubHeading>
          <div className="mt-6 space-y-4 text-lg leading-relaxed">
            {site.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-8 font-semibold">
            {site.name} {site.pastor.title} {site.pastor.name}
          </p>
        </div>
        <Image src={site.logo} alt={`${site.name} 로고`} width={1134} height={567} className="w-full" />
      </section>
    </div>
  );
}
