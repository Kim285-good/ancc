"use client";

import { useSearchParams } from "next/navigation";
import { useRef, type KeyboardEvent, type ReactNode } from "react";

type Tab = { key: string; label: string; panel: ReactNode };

/** 선택한 탭을 주소(?service=)에 남겨, 새로고침하거나 링크를 공유해도 같은 예배가 열리게 합니다. */
export function SermonTabsFromUrl({ tabs }: { tabs: Tab[] }) {
  const service = useSearchParams().get("service");
  const active = tabs.find((t) => t.key === service)?.key ?? tabs[0].key;
  return <SermonTabs tabs={tabs} active={active} onSelect={(key) => window.history.replaceState(null, "", `?service=${key}`)} />;
}

export function SermonTabs({ tabs, active, onSelect }: { tabs: Tab[]; active: string; onSelect?: (key: string) => void }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const current = tabs.find((t) => t.key === active)!;

  function onKeyDown(e: KeyboardEvent, i: number) {
    const last = tabs.length - 1;
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onSelect?.(tabs[next].key);
    buttons.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="예배 구분" className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
        {tabs.map((t, i) => {
          const selected = t.key === active;
          return (
            <button
              key={t.key}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`sermon-tab-${t.key}`}
              aria-selected={selected}
              aria-controls="sermon-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect?.(t.key)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`min-h-11 rounded-full px-1 text-[15px] whitespace-nowrap sm:text-[17px] ${
                selected ? "bg-white font-semibold text-accent ring-1 ring-line" : "text-ink-80 hover:text-accent"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <div key={active} role="tabpanel" id="sermon-panel" aria-labelledby={`sermon-tab-${active}`} className="mt-8">
        {current.panel}
      </div>
    </div>
  );
}
