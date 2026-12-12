import type { Metadata } from "next";
import { FeatureBanner } from "@/components/ui";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "연혁" };

const history = [
  { year: String(site.foundedYear), events: [`안병만 목사(현 원로목사) ${site.name} 개척`, `${site.denomination} 교단 가입`] },
  { year: "2001", events: ["방과 후 영어학교 개교 (12.22)"] },
  { year: "2009", events: ["킹스키즈 영어선교원 개원 (3.6)"] },
  { year: "2012", events: ["열방킹스키즈 어린이집 개원 (4.1)"] },
  { year: "2016", events: ["열방쉐마초등학교 개교 (3.2)"] },
  { year: "2018", events: ["쉐마초등학교, 미국 TRCS · CBC와 MOU 체결 (10월)"] },
  { year: String(site.motto.year), events: [`표어 “${site.motto.text}” (${site.motto.verse})`, `${site.pastor.title} ${site.pastor.name}`] },
];

export default function HistoryPage() {
  return (
    <div className="space-y-16">
      <FeatureBanner eyebrow={`Since ${site.foundedYear}`} title="새천년과 함께 태동한 생명의 공동체">
        <p>{site.foundedYear}년 개척 이후 다음세대 교육과 열방 선교의 길을 걸어왔습니다.</p>
      </FeatureBanner>

      <ol className="relative ml-2 border-l-2 border-line">
        {history.map((h) => (
          <li key={h.year} className="relative pb-12 pl-10 last:pb-0">
            <span className="absolute top-1.5 -left-[9px] size-4 rounded-full border-4 border-white bg-accent ring-1 ring-accent" />
            <p className="text-2xl font-bold tracking-tight text-accent tabular-nums">{h.year}</p>
            <ul className="mt-3 space-y-1.5">
              {h.events.map((e) => (
                <li key={e} className="text-lg">
                  {e}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
