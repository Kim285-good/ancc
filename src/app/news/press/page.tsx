import type { Metadata } from "next";
import { PressCard } from "@/components/PressCard";
import { getPressArticles } from "@/lib/data";

export const metadata: Metadata = { title: "언론보도" };

export default async function PressPage() {
  const articles = await getPressArticles();

  return (
    <>
      <p className="mb-5 text-sm text-muted">
        전체 <b className="text-ink">{articles.length}</b>건
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {articles.map((a) => (
          <li key={a.url}>
            <PressCard article={a} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
