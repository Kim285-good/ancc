import { PageHero } from "@/components/ui";
import { NewsTabs } from "./NewsTabs";

export default function NewsLayout({ children }: LayoutProps<"/news">) {
  return (
    <>
      <PageHero eyebrow="News" title="교회소식" description="공지사항 · 주보 · 사진첩" />
      <NewsTabs />
      {children}
    </>
  );
}
