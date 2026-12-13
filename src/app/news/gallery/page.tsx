import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { PhotoPlaceholder } from "@/components/ui";
import { getAlbums } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = { title: "사진첩" };

export default async function GalleryPage() {
  const albums = await getAlbums();

  return (
    <>
      {albums.length === 0 ? (
        <p className="rounded-3xl bg-surface p-10 text-center text-muted">등록된 사진이 없습니다.</p>
      ) : (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {albums.map((a) => {
            const cover = a.photos[0];
            return (
              <li key={a.id}>
                <Link href={`/news/gallery/${a.id}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                    {cover ? (
                      <ViewTransition name={`album-${a.id}`} share="photo-morph" default="none">
                        <Image
                          src={cover.src}
                          alt={cover.alt}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </ViewTransition>
                    ) : (
                      <PhotoPlaceholder label={a.title} />
                    )}
                  </div>
                  <p className="mt-4 text-lg font-semibold group-hover:underline">{a.title}</p>
                  <p className="text-sm text-muted">
                    {formatDateShort(a.date)} · 사진 {a.photos.length}장
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
