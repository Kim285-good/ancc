/** 약력 (원로목사 · 담임목사 탭 공용) — 바깥 간격과 너비는 쓰는 쪽에서 정합니다 */
export function Bio({ items }: { items: readonly { period: string; text: string }[] }) {
  return (
    <section>
      <h2 className="text-[28px] leading-[1.14] font-semibold">약력</h2>
      <ul className="mt-6 divide-y divide-line border-t border-line">
        {items.map((b) => (
          <li key={b.text} className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr] sm:gap-6">
            <span className="text-sm font-semibold text-muted tabular-nums sm:text-[15px]">{b.period}</span>
            <span>{b.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
