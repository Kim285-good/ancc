import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui";
import { getAlbum, getAlbums } from "@/lib/data";
import { formatDate } from "@/lib/format";

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/news/gallery/[id]">): Promise<Metadata> {
  const album = await getAlbum((await params).id);
  return { title: album?.title ?? "사진첩" };
}

export default async function AlbumPage({ params }: PageProps<"/news/gallery/[id]">) {
  const album = await getAlbum((await params).id);
  if (!album) notFound();

  return (
    <Section>
      <Link href="/news/gallery" className="text-sm text-muted hover:text-ink">
        ← 사진첩
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">{album.title}</h1>
      <p className="mt-2 text-muted">
        {formatDate(album.date)}
        {album.description && ` · ${album.description}`}
      </p>

      {album.photos.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-surface p-10 text-center text-muted">사진이 준비 중입니다.</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {album.photos.map((p) => (
            <li key={p.src} className="relative aspect-square overflow-hidden rounded-xl">
              <a href={p.src} target="_blank" rel="noreferrer">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
