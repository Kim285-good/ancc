"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useState } from "react";

/**
 * Google Analytics 4 방문 통계 (측정 ID 는 .env 의 NEXT_PUBLIC_GA_MEASUREMENT_ID)
 * 페이지를 옮길 때의 조회는 GA4 의 '향상된 측정 > 방문 기록 이벤트'(기본값: 켜짐)가 자동으로 기록합니다.
 */
export function GoogleAnalytics({ id }: { id: string }) {
  const pathname = usePathname();
  // 비밀번호 재설정 링크에는 토큰이 들어 있습니다. 주소가 Google 로 전송되지 않도록,
  // 이 링크로 들어온 방문은 다른 페이지로 옮겨가도(뒤로 가기 포함) 기록하지 않습니다.
  const [blocked] = useState(pathname === "/reset-password");
  if (blocked) return null;

  return (
    <>
      <Script id="ga-init">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(id)});`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} />
    </>
  );
}
