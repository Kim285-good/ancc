"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * 배너 뒤에 깔리는 사진 슬라이드 (FeatureBanner 에서 사진이 2장 이상일 때 사용)
 * 일정 시간마다 부드럽게 바뀌고, '동작 줄이기' 설정이면 자동으로 넘기지 않습니다.
 */
export function BannerSlideshow({ images, interval = 5000 }: { images: { src: string; alt: string }[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => window.clearTimeout(id);
  }, [count, paused, index, interval]);

  return (
    <>
      {images.map((img, i) => (
        <div key={img.src} aria-hidden={i !== index} className={`absolute inset-0 -z-20 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}>
          <Image src={img.src} alt={img.alt} fill priority={i === 0} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </div>
      ))}
      {count > 1 && (
        <div className="absolute right-5 bottom-5 z-10 flex gap-2 md:right-8 md:bottom-8" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}번째 사진 보기`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-white" : "w-3 bg-white/45 hover:bg-white/75"}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
