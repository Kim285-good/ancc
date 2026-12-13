import Image from "next/image";
import type { SermonLinkPreview } from "@/lib/youtube";

/** 설교 영상 썸네일. 누르면 유튜브가 새 창으로 열립니다. 썸네일이 없는 주소(채널 등)는 재생 아이콘만 보여줍니다. */
export function SermonThumbnail({ label, link, sizes }: { label: string; link: SermonLinkPreview; sizes: string }) {
  return (
    <a href={link.url} target="_blank" rel="noreferrer" className="group relative block aspect-video overflow-hidden rounded-2xl bg-tile">
      {link.thumbnail && (
        <Image src={link.thumbnail} alt="" fill sizes={sizes} className="object-cover transition duration-500 group-hover:scale-[1.03]" />
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#d2d2d7]/65 text-ink backdrop-blur-md transition group-hover:scale-105">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>
      </span>
      <span className="sr-only">
        {label} {link.title} (새 창)
      </span>
    </a>
  );
}
