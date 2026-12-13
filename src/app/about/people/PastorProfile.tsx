import Image from "next/image";
import { site } from "@/config/site";
import { Bio } from "./Bio";

/** 담임목사 탭: 인사말 + 약력 */
export function PastorProfile() {
  const { pastor } = site;

  return (
    <div className="space-y-20">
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

      <Bio items={pastor.bio} />
    </div>
  );
}
