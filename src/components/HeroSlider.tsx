"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export type HeroSlide = { src: string; alt: string };

/**
 * 홈 화면 맨 위 사진 슬라이드.
 * - 사진이 일정 시간마다 부드럽게 바뀌고, 그 위에 표어 문구가 고정으로 올라갑니다.
 * - 마우스를 올리거나 키보드로 들어오면 멈추고, '동작 줄이기' 설정을 켠 사용자에게는 자동으로 넘기지 않습니다.
 * - 사진이 없으면 단색 그라데이션 배경을 보여줍니다.
 */
export function HeroSlider({
  slides,
  eyebrow,
  title,
  verse,
  interval = 6000,
}: {
  slides: HeroSlide[];
  eyebrow: string;
  title: string;
  verse?: string;
  interval?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(index + 1), interval);
    return () => window.clearTimeout(id);
  }, [count, paused, index, interval, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="교회 사진"
      className="relative isolate h-[70vh] min-h-[28rem] max-h-[48rem] overflow-hidden bg-ink text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {count === 0 ? (
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-accent to-ink" />
      ) : (
        slides.map((s, i) => (
          <div
            key={s.src}
            aria-hidden={i !== index}
            className={`absolute inset-0 -z-10 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              priority={i === 0}
              sizes="100vw"
              className={`object-cover transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${
                i === index ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        ))
      )}
      {/* 글자가 잘 보이도록 어둡게 */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />

      <div className="container-page flex h-full flex-col justify-end pb-16 md:pb-24">
        <p className="text-xs font-semibold tracking-[0.25em] text-white/70 uppercase">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-tight font-bold tracking-tight drop-shadow md:text-6xl">“{title}”</h1>
        {verse && <p className="mt-3 text-lg text-white/80">{verse}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/worship" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-white/90">
            예배 안내
          </Link>
          <Link href="/about" className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold backdrop-blur-sm hover:bg-white/10">
            교회 소개
          </Link>
        </div>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-6 md:bottom-8">
          <div className="container-page flex items-center justify-end gap-4">
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${i + 1}번째 사진 보기`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"}`}
                />
              ))}
            </div>
            <div className="flex gap-1">
              <ArrowButton label="이전 사진" onClick={() => go(index - 1)} d="M15 6l-6 6 6 6" />
              <ArrowButton label="다음 사진" onClick={() => go(index + 1)} d="M9 6l6 6-6 6" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ArrowButton({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full border border-white/30 text-white hover:bg-white/15"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}
