import type { Metadata } from "next";
import { FeatureBanner } from "@/components/ui";
import { affiliates } from "@/config/site";
import { getFeaturePhotos } from "@/lib/data";
import { ConsultForm } from "./ConsultForm";

export const metadata: Metadata = { title: "열방킹스키즈아카데미" };

export default async function KingsKidsPage() {
  const a = affiliates.find((x) => x.slug === "kingskids")!;
  const [photo] = await getFeaturePhotos();

  return (
    <div className="space-y-20 md:space-y-24">
      {/* 1. 배너 + 바로가기 */}
      <div>
        <FeatureBanner
          eyebrow={`${a.nameEn} · ${a.note}`}
          image={photo}
          title={
            <>
              말씀으로
              <br />
              다음세대를 세웁니다
            </>
          }
        >
          <p>{a.summary}</p>
          <div className="flex flex-wrap gap-3 pt-6">
            <a href="#consult" className="rounded-full bg-accent px-[22px] py-[11px] text-[17px] text-white hover:bg-accent-focus">
              상담 예약하기
            </a>
            <a href={`tel:${a.phones[0]}`} className="rounded-full border border-accent-on-dark px-[22px] py-[11px] text-[17px] text-accent-on-dark hover:bg-white/5">
              전화 문의
            </a>
          </div>
        </FeatureBanner>

        {/* 한눈에 보기 */}
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line md:grid-cols-4">
          {[
            { k: "설립", v: a.history[0].date.slice(0, 4) },
            { k: "교육 과정", v: `${a.programs.length}개 과정` },
            { k: a.principal.title, v: a.principal.name },
            { k: "모집", v: a.note },
          ].map((x) => (
            <div key={x.k} className="bg-white p-5 text-center md:p-6">
              <dt className="text-sm text-muted">{x.k}</dt>
              <dd className="mt-1 text-[21px] font-semibold">{x.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 2. 교육 과정 */}
      <section>
        <Heading eyebrow="Programs" title="교육 과정" desc="영유아부터 초등까지, 같은 신앙의 울타리 안에서 자랍니다." />
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {a.programs.map((p, i) => (
            <li key={p.name} className="flex flex-col rounded-2xl border border-line p-6 md:p-8">
              <span className="text-[40px] leading-none font-semibold text-line tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-6 text-[21px] font-semibold">{p.name}</p>
              <p className="mt-2 text-ink-80">{p.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. 교육의 특징 */}
      <section className="rounded-2xl bg-tile p-6 text-white md:p-12">
        <p className="text-[17px] font-semibold text-white/60">Our Way</p>
        <h2 className="mt-2 text-[32px] leading-[1.1] font-semibold md:text-[40px]">이렇게 가르칩니다</h2>
        <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {a.features.map((f, i) => (
            <li key={f} className="border-t border-white/15 pt-5">
              <p className="text-sm text-white/50 tabular-nums">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-2 leading-relaxed text-white/90">{f}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. 걸어온 길 */}
      <section>
        <Heading eyebrow="History" title="걸어온 길" />
        <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-2 lg:grid-cols-5">
          {a.history.map((h) => (
            <li key={h.date} className="bg-white p-5">
              <p className="text-[28px] leading-none font-semibold tabular-nums">{h.date.slice(0, 4)}</p>
              <p className="mt-1 text-sm text-muted tabular-nums">{h.date.slice(5) || " "}</p>
              <p className="mt-4 leading-snug">{h.event}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. 상담 예약 */}
      <section id="consult" className="scroll-mt-28 rounded-2xl bg-surface p-4 md:p-8">
        <div className="px-2 pt-4 pb-8 md:px-2">
          <Heading eyebrow="Visit" title="상담 예약" desc="입학·등원 상담을 신청해 주세요. 담당 선생님이 전화로 일정을 확정해 드립니다." />
          <p className="mt-3 text-sm text-muted">
            전화 상담{" "}
            {a.phones.map((tel, i) => (
              <span key={tel}>
                {i > 0 && " · "}
                <a href={`tel:${tel}`} className="text-accent tabular-nums hover:underline">
                  {tel}
                </a>
              </span>
            ))}
          </p>
        </div>
        <ConsultForm programs={a.programs.map((p) => p.name)} times={[...a.consultTimes]} phone={a.phones[0]} />
      </section>
    </div>
  );
}

function Heading({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div>
      <p className="text-[17px] font-semibold text-muted">{eyebrow}</p>
      <h2 className="mt-2 text-[32px] leading-[1.1] font-semibold md:text-[40px]">{title}</h2>
      {desc && <p className="mt-3 text-[19px] text-muted">{desc}</p>}
    </div>
  );
}
