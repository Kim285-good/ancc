import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui";
import { directions, site, worship } from "@/config/site";

export const metadata: Metadata = { title: "예배안내" };

export default function WorshipPage() {
  const { contact, offeringAccount } = site;
  const query = encodeURIComponent(contact.address);

  return (
    <>
      <PageHero eyebrow="Worship" title="예배안내" description="예배 및 모임 · 온라인 헌금 · 오시는 길" />

      <Section id="schedule">
        <div className="grid gap-12 md:grid-cols-2">
          {worship.map((group) => (
            <div key={group.group}>
              <h2 className="mb-4 text-2xl font-bold">{group.group}</h2>
              <table className="w-full text-left">
                <thead className="sr-only">
                  <tr>
                    <th>예배</th>
                    <th>시간</th>
                    <th>장소</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line border-y border-line">
                  {group.services.map((s) => (
                    <tr key={s.name}>
                      <td className="py-4 pr-4">
                        <p className="font-semibold">{s.name}</p>
                        {s.note && <p className="text-sm text-muted">{s.note}</p>}
                      </td>
                      <td className="py-4 pr-4 font-medium whitespace-nowrap">{s.time}</td>
                      <td className="py-4 text-right text-muted whitespace-nowrap">{s.place}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-surface" id="offering">
        <h2 className="text-2xl font-bold md:text-3xl">온라인 헌금</h2>
        <div className="mt-6 rounded-2xl bg-white p-6 md:p-8">
          <p className="text-sm text-muted">통합 헌금계좌</p>
          <p className="mt-2 text-xl font-bold tabular-nums md:text-2xl">
            {offeringAccount.bank} {offeringAccount.number}
          </p>
          <p className="mt-1 text-muted">예금주: {offeringAccount.holder}</p>
        </div>
      </Section>

      <Section>
        <div id="location" className="scroll-mt-28 md:scroll-mt-40">
          <h2 className="text-2xl font-bold md:text-3xl">오시는 길</h2>
          <p className="mt-3 text-lg">
            {contact.address} {contact.addressDetail}
          </p>
          <p className="mt-1 text-muted">
            전화 <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            {contact.fax && <span className="ml-4">팩스 {contact.fax}</span>}
          </p>

          <div className="mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-line md:aspect-[21/9]">
            <iframe
              className="h-full w-full"
              src={`https://maps.google.com/maps?q=${query}&z=16&output=embed`}
              title={`${site.name} 지도`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`https://map.naver.com/p/search/${query}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium hover:border-ink"
            >
              네이버 지도로 보기
            </a>
            <a
              href={`https://map.kakao.com/link/search/${query}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium hover:border-ink"
            >
              카카오맵으로 보기
            </a>
          </div>

          {(directions.transit.length > 0 || directions.parking.length > 0) && (
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {[
                { title: "대중교통", items: directions.transit },
                { title: "주차 안내", items: directions.parking },
              ]
                .filter((d) => d.items.length > 0)
                .map((d) => (
                  <div key={d.title}>
                    <h3 className="text-lg font-bold">{d.title}</h3>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
                      {d.items.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
