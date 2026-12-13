import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 옮기거나 없앤 페이지의 예전 주소
  async redirects() {
    return [
      { source: "/about/affiliates", destination: "/affiliates/kingskids", permanent: true },
      // 담임목사 소개는 섬기는 분들 페이지의 탭으로 합쳤습니다.
      { source: "/about/pastor", destination: "/about/people?tab=pastor", permanent: true },
      // 주보 메뉴는 없앴습니다.
      { source: "/news/bulletins", destination: "/news", permanent: true },
    ];
  },
  partialPrefetching: true,
  images: {
    // 관리자 페이지에서 올린 사진첩 사진 (Cloudinary)
    // 홈 화면의 설교 영상 썸네일 (YouTube)
    remotePatterns: [new URL("https://res.cloudinary.com/**"), new URL("https://i.ytimg.com/vi/**")],
  },
  experimental: {
    // 회원가입 폼에 증명사진(최대 5MB)이 담겨 오므로 server action 요청 크기 제한을 늘립니다. (기본 1MB)
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
