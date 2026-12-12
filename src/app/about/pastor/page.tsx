import type { Metadata } from "next";
import Image from "next/image";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "담임목사" };

export default function PastorPage() {
  const { pastor } = site;

  return (
    <div className="space-y-20">
      {/* 인사말: 사진 + 글 */}
      <section className="grid items-start gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
        <div className="md:sticky md:top-28">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
            <Image src={pastor.photo} alt={`${pastor.name} ${pastor.title}`} fill priority sizes="(min-width: 768px) 18rem, 100vw" className="object-cover object-top" />
          </div>
          <p className="mt-5 text-[17px] font-semibold text-muted">{pastor.title}</p>
          <p className="mt-1 text-[34px] leading-[1.1] font-semibold">{pastor.name} 목사</p>
        </div>

        <div>
          <p className="text-[17px] font-semibold text-muted">인사말</p>
          <h2 className="mt-3 text-[32px] leading-[1.15] font-semibold whitespace-pre-line md:text-[40px] md:leading-[1.1]">
            {pastor.greetingTitle}
          </h2>
          <div className="mt-8 space-y-5 text-[17px] leading-[1.75] text-ink-80">
            {pastor.greeting.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-10 text-right text-[17px]">
            {site.name} {pastor.title} <span className="ml-1 text-[21px] font-semibold">{pastor.name}</span>
          </p>
        </div>
      </section>

      {/* 약력 */}
      <section className="rounded-2xl bg-surface p-6 md:p-10">
        <h2 className="text-[28px] leading-[1.14] font-semibold">약력</h2>
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {pastor.bio.map((b) => (
            <li key={b.text} className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr] sm:gap-6">
              <span className="text-sm font-semibold text-muted tabular-nums sm:text-[15px]">{b.period}</span>
              <span>{b.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
