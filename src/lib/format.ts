/** "2026-11-22" → "2026년 11월 22일" */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

/** "2026-11-22" → "2026.11.22" */
export function formatDateShort(iso: string) {
  return iso.slice(0, 10).replaceAll("-", ".");
}
