import { PageHero } from "@/components/ui";
import { NewsTabs } from "./NewsTabs";

export default function NewsLayout({ children }: LayoutProps<"/news">) {
  return (
    <>
      <PageHero eyebrow="News" title="교회소식" description="교회의 공지와 주보, 함께한 순간들을 나눕니다." />
      <NewsTabs />
      {children}
    </>
  );
}
