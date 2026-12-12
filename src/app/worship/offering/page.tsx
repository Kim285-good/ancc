import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { SubHeading } from "@/components/ui";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "온라인 헌금" };

export default function OfferingPage() {
  const acc = site.offeringAccount;

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-tile p-8 text-white md:p-12">
        <p className="text-sm font-semibold text-white/60">Online Offering</p>
        <p className="mt-6 text-sm text-white/70">통합 헌금계좌</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums md:text-4xl">{acc.number}</p>
        <p className="mt-2 text-lg text-white/80">
          {acc.bank} · 예금주 {acc.holder}
        </p>
        <CopyButton
          text={`${acc.bank} ${acc.number}`}
          label="계좌번호 복사"
          className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-focus"
        />
      </section>

      <section>
        <SubHeading>안내</SubHeading>
        <ul className="mt-6 space-y-3 text-muted">
          <li className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ink-80" />
            십일조, 감사헌금, 선교헌금, 비전헌금, 구제헌금, 장학헌금 모두 위 계좌로 드릴 수 있습니다.
          </li>
          <li className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ink-80" />
            문의: 교회 사무실 <a href={`tel:${site.contact.phone}`} className="font-semibold text-ink">{site.contact.phone}</a>
          </li>
        </ul>
      </section>
    </div>
  );
}
