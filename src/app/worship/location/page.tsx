import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { SubHeading } from "@/components/ui";
import { directions, site } from "@/config/site";

export const metadata: Metadata = { title: "오시는 길" };

export default function LocationPage() {
  const { contact } = site;
  const query = encodeURIComponent(contact.address);
  const guides = [
    { title: "대중교통", items: directions.transit },
    { title: "주차 안내", items: directions.parking },
  ].filter((d) => d.items.length > 0);

  return (
    <div className="space-y-12">
      <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-line ring-1 ring-line md:aspect-[16/9]">
        <iframe
          className="h-full w-full"
          src={`https://maps.google.com/maps?q=${query}&z=16&output=embed`}
          title={`${site.name} 지도`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <dl className="divide-y divide-line border-y border-line">
        <div className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr] sm:items-center">
          <dt className="font-semibold text-muted">주소</dt>
          <dd className="flex flex-wrap items-center gap-3 text-lg">
            {contact.address} {contact.addressDetail}
            <CopyButton text={contact.address} label="주소 복사" className="rounded-full px-3 py-1 text-xs font-medium ring-1 ring-line hover:ring-ink/30" />
          </dd>
        </div>
        <div className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr]">
          <dt className="font-semibold text-muted">전화</dt>
          <dd className="text-lg">
            <a href={`tel:${contact.phone}`} className="hover:text-accent">{contact.phone}</a>
          </dd>
        </div>
        {contact.fax && (
          <div className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr]">
            <dt className="font-semibold text-muted">팩스</dt>
            <dd className="text-lg">{contact.fax}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap gap-2">
        <a href={`https://map.naver.com/p/search/${query}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#03c75a] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
          네이버 지도로 보기 ↗
        </a>
        <a href={`https://map.kakao.com/link/search/${query}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#fee500] px-5 py-2.5 text-sm font-semibold text-ink hover:opacity-90">
          카카오맵으로 보기 ↗
        </a>
      </div>

      {guides.map((d) => (
        <section key={d.title}>
          <SubHeading>{d.title}</SubHeading>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-muted">
            {d.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
