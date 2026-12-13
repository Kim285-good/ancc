import type { Metadata } from "next";
import Image from "next/image";
import { Tabs } from "@/components/Tabs";
import { evangelists } from "@/config/site";
import { ElderProfile } from "./ElderProfile";
import { PastorProfile } from "./PastorProfile";

export const metadata: Metadata = { title: "섬기는 분들" };

const tabs = [
  { key: "elder", label: "원로목사", panel: <ElderProfile /> },
  { key: "pastor", label: "담임목사", panel: <PastorProfile /> },
  { key: "evangelist", label: "전도사", panel: <Evangelists /> },
];

export default function PeoplePage() {
  return <Tabs tabs={tabs} param="tab" label="섬기는 분들 구분" />;
}

function Evangelists() {
  return (
    <ul className="grid gap-5 lg:grid-cols-2">
      {evangelists.map((p) => (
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
              <span className="ml-1.5 text-[17px] font-normal text-muted">{p.role}</span>
            </p>
            {p.summary && <p className="mt-3 leading-relaxed text-ink-80">{p.summary}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
