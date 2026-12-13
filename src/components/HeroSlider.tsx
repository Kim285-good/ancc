"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

/** position: 화면 비율이 달라 사진이 잘릴 때 남길 부분 (CSS object-position, 기본은 가운데) */
export type HeroSlide = { src: string; alt: string; position?: string };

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
    // 헤더 뒤까지 화면을 꽉 채웁니다. (홈에서는 헤더가 투명하게 위에 얹힘)
    <section
      aria-roledescription="carousel"
      aria-label="교회 사진"
      className="relative isolate h-svh min-h-[34rem] overflow-hidden bg-tile text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {count === 0 ? (
        <div className="absolute inset-0 -z-10 bg-tile" />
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
              sizes="max(100vw, 178vh)"
              style={{ objectPosition: s.position }}
              className={`object-cover transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${
                i === index ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        ))
      )}
      {/* 사진은 살리고 글자가 있는 왼쪽과 헤더·아래쪽만 어둡게 */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/50 via-black/15 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/35 via-transparent via-30% to-black/30" />

      {/* 짧은 머리말 → 큰 표어 → 한 줄 부제 → 버튼이 차례로 떠오릅니다 (globals.css 의 hero-rise) */}
      <div className="container-page flex h-full flex-col items-start justify-center pt-16 pb-12 text-left">
        <p className="hero-rise text-[17px] font-semibold text-white/85 md:text-[21px]">{eyebrow}</p>
        <h1 className="hero-rise mt-3 text-[clamp(3.5rem,9vw,8rem)] leading-[1.05] font-bold tracking-[-0.035em] [animation-delay:150ms]">{title}</h1>
        {verse && (
          <p className="hero-rise mt-4 text-[21px] text-white/85 [animation-delay:350ms] md:mt-6 md:text-[28px] md:leading-[1.14]">{verse}</p>
        )}
        <div className="hero-rise mt-8 flex flex-wrap gap-3 [animation-delay:500ms] md:mt-10">
          <Link href="/worship" className="rounded-full bg-accent px-[22px] py-[11px] text-[17px] text-white hover:bg-accent-focus">
            예배 안내
          </Link>
          <Link href="/about" className="rounded-full border border-white/70 px-[22px] py-[11px] text-[17px] text-white hover:bg-white/15">
            교회 소개
          </Link>
        </div>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-6 md:bottom-8">
          <div className="container-page flex items-center justify-between gap-4 md:justify-end">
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
      className="flex size-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/30"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={d} />
      </svg>
    </button>
  );
}
