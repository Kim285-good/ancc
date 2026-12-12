import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-32 text-center">
      <p className="text-sm font-semibold text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="mt-3 text-muted">주소가 바뀌었거나 삭제된 페이지일 수 있습니다.</p>
      <Link href="/" className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white">
        홈으로
      </Link>
    </div>
  );
}
