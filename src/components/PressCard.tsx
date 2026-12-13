import Image from "next/image";
import type { PressArticle } from "@/config/press";
import { site } from "@/config/site";
import { formatDateShort } from "@/lib/format";

const fits = { cover: "object-cover", contain: "object-contain", top: "object-cover object-top" };

/** 신문기사 카드: 사진 + 제목 + 신문사 · 날짜. 누르면 원문이 새 창으로 열립니다. (홈 화면 · 언론보도) */
export function PressCard({ article: a, sizes }: { article: PressArticle; sizes: string }) {
  return (
    <a href={a.url} target="_blank" rel="noreferrer" className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-left">
      <div className="relative aspect-3/2 bg-surface">
        {a.photo ? (
          <Image src={a.photo} alt="" fill sizes={sizes} className={fits[a.fit ?? "cover"]} />
        ) : (
          <Image src={site.logo} alt="" fill sizes={sizes} className="object-contain p-12" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[19px] leading-[1.4] font-semibold break-keep wrap-anywhere group-hover:text-accent">{a.title}</p>
        <p className="mt-auto pt-6 text-sm text-muted tabular-nums">
          {a.source} · {formatDateShort(a.date)}
        </p>
      </div>
    </a>
  );
}
