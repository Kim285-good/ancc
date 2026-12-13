import Image from "next/image";
import { elder } from "@/config/site";
import { Bio } from "./Bio";

/** 원로목사 탭: 소개 + 약력 + 저서 */
export function ElderProfile() {
  return (
    <div className="space-y-20">
      <section className="grid items-start gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
        <div className="md:sticky md:top-28">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
            <Image src={elder.photo} alt={`${elder.name} ${elder.title}`} fill priority sizes="(min-width: 768px) 18rem, 100vw" className="object-cover object-top" />
          </div>
          <p className="mt-5 text-[17px] font-semibold text-muted">{elder.title}</p>
          <p className="mt-1 text-[34px] leading-[1.1] font-semibold">{elder.name} 목사</p>
        </div>

        <div>
          <p className="text-[17px] leading-[1.75] text-ink-80">{elder.summary}</p>
          <div className="mt-12">
            <Bio items={elder.bio} />
          </div>
        </div>
      </section>

      {/* 저서: 언론보도와 같은 모양의 카드. 누르면 서점(또는 소개 기사)이 새 창으로 열립니다 */}
      <section>
        <h2 className="text-[28px] leading-[1.14] font-semibold">저서</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
          {elder.books.map((b) => (
            <li key={b.title}>
              <a href={b.url} target="_blank" rel="noreferrer" className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
                <div className="bg-surface p-5 sm:p-7">
                  <div className="relative aspect-3/4">
                    <Image src={b.cover} alt="" fill sizes="(min-width: 768px) 15rem, 45vw" className="object-contain" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <p className="text-[17px] leading-[1.4] font-semibold break-keep group-hover:text-accent sm:text-[19px]">{b.title}</p>
                  <p className="mt-auto pt-4 text-sm text-muted break-keep tabular-nums sm:pt-6">{[b.sub, b.year].filter(Boolean).join(" · ")}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">그 밖의 교재: {elder.otherBooks.join(" · ")}</p>
      </section>
    </div>
  );
}
