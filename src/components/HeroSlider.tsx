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

  const go = useCallback(
    (n: number) => setIndex(((n % count) + count) % count),
    [count],
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(index + 1), interval);
    return () => window.clearTimeout(id);
  }, [count, paused, index, interval, go]);

  return (
    // 화면 끝까지 채우지 않고 본문 폭(container-page) 안에 둥근 카드로 둡니다.
    <div className="container-page pt-6 md:pt-8">
      <section
        aria-roledescription="carousel"
        aria-label="교회 사진"
        className="relative isolate h-[70vh] min-h-[28rem] max-h-[40rem] overflow-hidden rounded-2xl bg-tile text-white"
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
                sizes="100vw"
                className={`object-cover transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${
                  i === index ? "scale-105" : "scale-100"
                }`}
              />
            </div>
          ))
        )}
        {/* 글자가 잘 보이도록 어둡게 */}
        <div className="absolute inset-0 -z-10 bg-black/40" />

        {/* 왼쪽 정렬 (사진이 가려지지 않도록): 짧은 머리말 → 큰 제목 → 한 줄 부제 → 파란 pill 두 개 */}
        <div className="flex h-full flex-col items-start justify-center px-8 pt-8 text-left md:px-14 lg:px-20">
          <p className="text-[17px] font-semibold text-white/80">{eyebrow}</p>
          <h1 className="mt-3 text-[34px] leading-[1.07] font-semibold tracking-[-0.01em] md:text-[56px]">
            {title}
          </h1>
          {verse && (
            <p className="mt-3 text-[21px] text-white/80 md:text-[28px] md:leading-[1.14]">
              {verse}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/worship"
              className="rounded-full bg-accent px-[22px] py-[11px] text-[17px] text-white hover:bg-accent-focus"
            >
              예배 안내
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-accent-on-dark px-[22px] py-[11px] text-[17px] text-accent-on-dark hover:bg-white/5"
            >
              교회 소개
            </Link>
          </div>
        </div>

        {count > 1 && (
          <div className="absolute inset-x-0 bottom-6 md:bottom-8">
            <div className="flex items-center justify-center gap-4 px-6 md:justify-end md:px-8">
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
                <ArrowButton
                  label="이전 사진"
                  onClick={() => go(index - 1)}
                  d="M15 6l-6 6 6 6"
                />
                <ArrowButton
                  label="다음 사진"
                  onClick={() => go(index + 1)}
                  d="M9 6l6 6-6 6"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ArrowButton({
  label,
  onClick,
  d,
}: {
  label: string;
  onClick: () => void;
  d: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full bg-[#d2d2d7]/65 text-ink backdrop-blur-md hover:bg-[#d2d2d7]/85"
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
