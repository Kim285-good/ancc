import type { Metadata } from "next";
import { SubHeading } from "@/components/ui";
import { people, site } from "@/config/site";

export const metadata: Metadata = { title: "섬기는 분들" };

const groups = [
  { title: "교역자", roles: ["담임목사", "전도사"] },
  { title: "장로", roles: ["시무장로"] },
  { title: "원로 · 은퇴", roles: ["원로목사", "은퇴목사", "은퇴장로"] },
];

export default function PeoplePage() {
  const pastor = site.pastor;

  return (
    <div className="space-y-16">
      <section className="flex flex-col items-start gap-6 rounded-3xl bg-ink p-8 text-white md:flex-row md:items-center md:p-12">
        <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-white/10 text-3xl font-bold">
          {pastor.name.slice(0, 1)}
        </span>
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-white/60 uppercase">Senior Pastor</p>
          <p className="mt-2 text-3xl font-bold">
            {pastor.name} <span className="text-xl font-medium text-white/70">{pastor.title}</span>
          </p>
          <p className="mt-2 text-white/70">{site.name}</p>
        </div>
      </section>

      {groups.map((g) => {
        const list = people.filter((p) => g.roles.includes(p.role));
        return (
          <section key={g.title}>
            <SubHeading>{g.title}</SubHeading>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {list.flatMap((p) =>
                p.names.map((name) => (
                  <li key={`${p.role}-${name}`} className="rounded-2xl p-6 text-center ring-1 ring-line">
                    <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-soft text-lg font-bold text-accent">
                      {name.slice(0, 1)}
                    </span>
                    <p className="mt-4 text-lg font-semibold">{name}</p>
                    <p className="text-sm text-muted">{p.role}</p>
                  </li>
                )),
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
