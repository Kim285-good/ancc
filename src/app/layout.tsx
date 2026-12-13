import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense, ViewTransition } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { VerifyEmailBanner } from "@/components/auth/VerifyEmailBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/config/site";
import { getSiteSettings } from "@/lib/data";
import "./globals.css";

const pretendard = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // 관리자 설정에서 설교 링크를 지정하면 헤더·푸터의 '설교' 메뉴가 그 주소로 바로 이동합니다.
  const { sermonsUrl } = await getSiteSettings();
  const linkOverrides = { "/sermons": sermonsUrl };

  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      {/* 브라우저 확장 프로그램이 body에 속성을 추가해 생기는 hydration 경고를 무시 (body 태그 자체에만 적용) */}
      <body className="flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <Header
          linkOverrides={linkOverrides}
          auth={
            <Suspense fallback={null}>
              <AuthNav />
            </Suspense>
          }
          mobileAuth={
            <Suspense fallback={null}>
              <AuthNav />
            </Suspense>
          }
        />
        <Suspense fallback={null}>
          <VerifyEmailBanner />
        </Suspense>
        {/* 페이지를 옮기면 본문만 부드럽게 바뀝니다 (globals.css 의 page-fade) */}
        <ViewTransition default="none" update="page-fade">
          <main className="flex-1">{children}</main>
        </ViewTransition>
        <Footer linkOverrides={linkOverrides} />
      </body>
    </html>
  );
}
