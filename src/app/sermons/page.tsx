import type { Metadata } from "next";
import { SermonThumbnail } from "@/components/SermonThumbnail";
import { Tabs } from "@/components/Tabs";
import { sermonServices } from "@/config/site";
import { getSermonLinks } from "@/lib/youtube";

export const metadata: Metadata = { title: "설교 다시보기" };

/** 예배별 탭: 관리자 설정에 넣은 영상의 썸네일(누르면 유튜브로 이동)과 입력한 성경봉독 · 설교자 */
export default async function SermonsPage() {
  const links = await getSermonLinks();

  const tabs = sermonServices.map(({ key, label }) => {
    const link = links.find((l) => l.key === key);
    return {
      key,
      label,
      panel: link ? (
        <>
          <SermonThumbnail label={label} link={link.link} sizes="(min-width: 1024px) 56rem, 100vw" />
          {link.detail && <p className="mt-4 text-muted">{link.detail}</p>}
        </>
      ) : (
        <p className="rounded-2xl bg-surface p-10 text-center text-muted">등록된 설교가 없습니다.</p>
      ),
    };
  });

  return <Tabs tabs={tabs} param="service" label="예배 구분" />;
}
