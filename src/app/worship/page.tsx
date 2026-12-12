import type { Metadata } from "next";
import { FeatureBanner, SubHeading } from "@/components/ui";
import { site, worship } from "@/config/site";
import { getFeaturePhotos } from "@/lib/data";

export const metadata: Metadata = { title: "예배 및 모임" };

export default async function WorshipPage() {
  const photos = await getFeaturePhotos();
  const main = worship[0].services[0];

  return (
    <div className="space-y-16">
      <FeatureBanner
        eyebrow="Worship"
        image={photos[1] ?? photos[0]}
        title={
          <>
            모일 때마다
            <br />
            예배와 기도, 찬양으로
          </>
        }
      >
        <p>
          {main.name} {main.time} · {main.place}
        </p>
        <p>처음 오신 분도 언제든 환영합니다.</p>
      </FeatureBanner>

      {worship.map((group) => (
        <section key={group.group}>
          <SubHeading>{group.group}</SubHeading>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {group.services.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-4 rounded-2xl p-6 ring-1 ring-line">
                <div>
                  <p className="text-lg font-bold">{s.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {s.place}
                    {s.note && ` · ${s.note}`}
                  </p>
                </div>
                <p className="shrink-0 text-right font-bold text-accent tabular-nums">{s.time}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-muted">
        문의 <a href={`tel:${site.contact.phone}`} className="font-semibold text-ink">{site.contact.phone}</a>
      </p>
    </div>
  );
}
