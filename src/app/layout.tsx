import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { VerifyEmailBanner } from "@/components/auth/VerifyEmailBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/config/site";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      {/* 브라우저 확장 프로그램이 body에 속성을 추가해 생기는 hydration 경고를 무시 (body 태그 자체에만 적용) */}
      <body className="flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <Header
          auth={
            <Suspense fallback={null}>
              <AuthNav tone="dark" />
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
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
