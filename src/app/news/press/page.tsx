import type { Metadata } from "next";
import { PressCard } from "@/components/PressCard";
import { pressArticles } from "@/config/press";

export const metadata: Metadata = { title: "언론보도" };

export default function PressPage() {
  return (
    <>
      <p className="mb-5 text-sm text-muted">
        전체 <b className="text-ink">{pressArticles.length}</b>건
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {pressArticles.map((a) => (
          <li key={a.url}>
            <PressCard article={a} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
