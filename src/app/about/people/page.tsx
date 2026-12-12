import type { Metadata } from "next";
import Image from "next/image";
import { people } from "@/config/site";

export const metadata: Metadata = { title: "섬기는 분들" };

const groups = [
  { key: "원로목사", title: "원로목사", desc: "교회를 개척하고 오랜 시간 말씀으로 섬겨 오신 분" },
  { key: "교역자", title: "교역자", desc: "예배와 교육, 성도의 신앙을 함께 돌보는 분들" },
] as const;

export default function PeoplePage() {
  return (
    <div className="space-y-16">
      {groups.map((g) => {
        const list = people.filter((p) => p.group === g.key);
        if (list.length === 0) return null;
        return (
          <section key={g.key}>
            <h2 className="text-[28px] leading-[1.14] font-semibold">{g.title}</h2>
            <p className="mt-2 text-muted">{g.desc}</p>

            <ul className={`mt-6 grid gap-5 ${list.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {list.map((p) => (
                <li key={p.name} className="flex gap-5 rounded-2xl bg-surface p-5 md:gap-7 md:p-7">
                  <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl bg-white sm:w-32 md:w-36">
                    {p.photo ? (
                      <Image src={p.photo} alt={`${p.name} ${p.role}`} fill sizes="9rem" className="object-cover object-top" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-2xl font-semibold text-muted">{p.name.slice(0, 1)}</span>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col justify-center">
                    <p className="text-sm font-semibold text-muted">{p.role}</p>
                    <p className="mt-1 text-[28px] leading-[1.14] font-semibold">
                      {p.name}
                      <span className="ml-1.5 text-[17px] font-normal text-muted">{p.role === "원로목사" ? "목사" : p.role}</span>
                    </p>
                    {p.summary && <p className="mt-3 leading-relaxed text-ink-80">{p.summary}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
