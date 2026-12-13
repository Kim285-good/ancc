"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useRef, type KeyboardEvent, type ReactNode } from "react";

type Tab = { key: string; label: string; panel: ReactNode };

/** param: 주소에 남길 이름(?param=key) / label: 화면 낭독기용 탭 묶음 이름 */
type Props = { tabs: Tab[]; param: string; label: string };

/**
 * 알약 모양 탭 (설교 다시보기 · 섬기는 분들)
 * 선택한 탭을 주소에 남겨, 새로고침하거나 링크를 공유해도 같은 탭이 열리게 합니다.
 * 주소는 브라우저에서 읽으므로, 그 전까지는 첫 번째 탭을 보여줍니다.
 */
export function Tabs(props: Props) {
  return (
    <Suspense fallback={<TabsView {...props} active={props.tabs[0].key} />}>
      <TabsFromUrl {...props} />
    </Suspense>
  );
}

function TabsFromUrl(props: Props) {
  const { tabs, param } = props;
  const value = useSearchParams().get(param);
  const active = tabs.find((t) => t.key === value)?.key ?? tabs[0].key;
  return <TabsView {...props} active={active} onSelect={(key) => window.history.replaceState(null, "", `?${param}=${key}`)} />;
}

function TabsView({ tabs, param, label, active, onSelect }: Props & { active: string; onSelect?: (key: string) => void }) {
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
      <div role="tablist" aria-label={label} className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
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
              id={`${param}-tab-${t.key}`}
              aria-selected={selected}
              aria-controls={`${param}-panel`}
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
      <div key={active} role="tabpanel" id={`${param}-panel`} aria-labelledby={`${param}-tab-${active}`} className="mt-8">
        {current.panel}
      </div>
    </div>
  );
}
