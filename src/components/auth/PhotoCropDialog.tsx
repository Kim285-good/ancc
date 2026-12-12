"use client";

import { useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { PHOTO_ASPECT, PHOTO_OUTPUT } from "@/lib/auth/profile";

/**
 * 증명사진 크롭 창: 3:4 틀에 맞춰 사진을 끌어서 옮기고 확대/축소한 뒤,
 * 600×800 JPEG 로 잘라 onDone 에 넘깁니다.
 */
export function PhotoCropDialog({
  src,
  onDone,
  onCancel,
}: {
  src: string;
  onDone: (file: File) => void;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function confirm() {
    if (!area) return;
    setBusy(true);
    setError(undefined);
    try {
      onDone(await cropToFile(src, area));
    } catch (err) {
      console.error(err);
      setError("사진을 자르지 못했습니다. 다른 사진으로 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault(); // Esc 로 닫힐 때도 onCancel 흐름을 타도록
        onCancel();
      }}
      aria-labelledby="photo-crop-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl bg-white p-0 backdrop:bg-black/50"
    >
      <div className="border-b border-line px-4 py-3">
        <h2 id="photo-crop-title" className="text-base font-semibold">
          증명사진 자르기
        </h2>
        <p className="mt-0.5 text-sm text-muted">얼굴이 틀 가운데 오도록 사진을 움직이고 크기를 맞춰 주세요.</p>
      </div>

      <div className="relative h-[min(60vh,420px)] bg-tile">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          minZoom={1}
          maxZoom={4}
          aspect={PHOTO_ASPECT}
          showGrid
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>

      <div className="space-y-4 px-4 py-4">
        <label className="flex items-center gap-3 text-sm">
          <span className="shrink-0 text-muted">확대</span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-[var(--color-accent)]"
            aria-label="사진 확대"
          />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-xl border border-line bg-white text-base font-semibold transition hover:bg-surface"
          >
            취소
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!area || busy}
            className="h-12 rounded-full bg-accent text-base font-semibold text-white transition hover:bg-accent-focus disabled:opacity-60"
          >
            {busy ? "자르는 중…" : "이 영역 사용"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** 선택한 영역을 600×800 JPEG 파일로 만듭니다. */
async function cropToFile(src: string, area: Area): Promise<File> {
  const img = new Image();
  img.src = src;
  await img.decode();

  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_OUTPUT.width;
  canvas.height = PHOTO_OUTPUT.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d context 를 만들 수 없습니다.");

  ctx.fillStyle = "#fff"; // 투명 PNG 는 흰 배경으로
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("이미지 변환 실패");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
