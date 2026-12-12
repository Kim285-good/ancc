import type { Metadata } from "next";
import { FeatureBanner, SubHeading } from "@/components/ui";
import { affiliates } from "@/config/site";

export const metadata: Metadata = { title: "부설기관" };

export default function AffiliatesPage() {
  return (
    <div className="space-y-20">
      {affiliates.map((a) => (
        <div key={a.name} className="space-y-16">
          <FeatureBanner
            eyebrow={a.nameEn}
            title={
              <>
                {a.name}
                <span className="mt-3 block w-fit rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold">{a.note}</span>
              </>
            }
          >
            <p>{a.summary}</p>
          </FeatureBanner>

          <section>
            <SubHeading>교육 과정</SubHeading>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {a.programs.map((p, i) => (
                <li key={p.name} className="rounded-2xl p-6 ring-1 ring-line">
                  <p className="text-sm font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-2 text-lg font-bold text-accent">{p.name}</p>
                  <p className="mt-1 text-muted">{p.desc}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SubHeading>교육의 특징</SubHeading>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {a.features.map((f) => (
                <li key={f} className="flex gap-3 rounded-2xl bg-surface p-6 leading-relaxed">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <blockquote className="rounded-3xl bg-accent-soft p-8 md:p-12">
            <p className="text-xl leading-relaxed font-semibold md:text-2xl">“{a.quote.text}”</p>
            <footer className="mt-4 text-muted">— {a.quote.by}</footer>
          </blockquote>

          <section>
            <SubHeading>걸어온 길</SubHeading>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {a.history.map((h) => (
                <li key={h.date} className="flex gap-6 py-4">
                  <span className="w-24 shrink-0 font-semibold text-accent tabular-nums">{h.date}</span>
                  <span>{h.event}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-8 text-white md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-white/60 uppercase">Contact</p>
              <p className="mt-1 text-lg font-semibold">입학 · 상담 문의</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {a.phones.map((tel) => (
                <a key={tel} href={`tel:${tel}`} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink tabular-nums hover:bg-white/90">
                  {tel}
                </a>
              ))}
            </div>
          </section>
        </div>
      ))}
    </div>
  );
}
