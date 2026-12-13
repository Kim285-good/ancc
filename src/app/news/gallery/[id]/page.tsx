import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { getAlbum, getAlbums, staticIdParams } from "@/lib/data";
import { formatDate } from "@/lib/format";

export async function generateStaticParams() {
  return staticIdParams(await getAlbums());
}

export async function generateMetadata({ params }: PageProps<"/news/gallery/[id]">): Promise<Metadata> {
  const album = await getAlbum((await params).id);
  return { title: album?.title ?? "사진첩" };
}

export default async function AlbumPage({ params }: PageProps<"/news/gallery/[id]">) {
  const album = await getAlbum((await params).id);
  if (!album) notFound();

  return (
    <div>
      <Link href="/news/gallery" className="text-sm text-muted hover:text-ink">
        ← 사진첩 목록
      </Link>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">{album.title}</h2>
      <p className="mt-2 text-muted">
        {formatDate(album.date)}
        {album.description && ` · ${album.description}`}
      </p>

      {album.photos.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-surface p-10 text-center text-muted">사진이 준비 중입니다.</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {album.photos.map((p, i) => {
            const image = <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />;
            return (
              <li key={p.src} className="relative aspect-square overflow-hidden rounded-xl">
                <a href={p.src} target="_blank" rel="noreferrer">
                  {/* 첫 사진은 목록의 표지 사진과 이어지며 움직입니다 */}
                  {i === 0 ? (
                    <ViewTransition name={`album-${album.id}`} share="photo-morph" default="none">
                      {image}
                    </ViewTransition>
                  ) : (
                    image
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
