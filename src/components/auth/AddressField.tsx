"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 주소 입력: [우편번호 검색] 버튼 → Kakao 우편번호 서비스에서 고르면 우편번호·기본 주소가 채워지고,
 * 그 아래 세부 주소(동·호수)를 직접 입력합니다.
 * https://postcode.map.kakao.com/guide (무료, 키 필요 없음)
 */

// 2027년부터 t1.daumcdn.net 주소는 막히므로 kakaocdn 주소를 씁니다.
const POSTCODE_SCRIPT = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

type PostcodeData = {
  zonecode: string;
  address: string;
  roadAddress: string;
  jibunAddress: string;
  userSelectedType: "R" | "J";
  bname: string;
  buildingName: string;
  apartment: "Y" | "N";
};
type PostcodeCtor = new (options: {
  oncomplete: (data: PostcodeData) => void;
  width?: string;
  height?: string;
}) => { embed: (el: HTMLElement) => void };

declare global {
  interface Window {
    kakao?: { Postcode?: PostcodeCtor };
  }
}

let scriptPromise: Promise<PostcodeCtor> | undefined;
function loadPostcode() {
  scriptPromise ??= new Promise<PostcodeCtor>((resolve, reject) => {
    if (window.kakao?.Postcode) return resolve(window.kakao.Postcode);
    const script = document.createElement("script");
    script.src = POSTCODE_SCRIPT;
    script.async = true;
    script.onload = () => (window.kakao?.Postcode ? resolve(window.kakao.Postcode) : reject(new Error("no Postcode")));
    script.onerror = () => reject(new Error("우편번호 서비스를 불러오지 못했습니다."));
    document.head.appendChild(script);
  }).catch((err) => {
    scriptPromise = undefined; // 다음에 다시 시도할 수 있게
    throw err;
  });
  return scriptPromise;
}

/** 도로명 주소에 (법정동, 건물명) 참고 항목을 붙입니다 — Kakao 가이드의 예제 방식 */
function fullAddress(data: PostcodeData) {
  if (data.userSelectedType === "J") return data.jibunAddress || data.address;
  const extra = [
    data.bname && /[동로가]$/.test(data.bname) ? data.bname : "",
    data.buildingName && data.apartment === "Y" ? data.buildingName : "",
  ].filter(Boolean);
  return extra.length ? `${data.roadAddress} (${extra.join(", ")})` : data.roadAddress;
}

const inputClass = (error?: string) =>
  `block h-12 w-full rounded-xl border bg-white px-4 text-base outline-none transition focus:border-accent-focus focus:ring-2 focus:ring-accent-focus/20 ${
    error ? "border-red-600" : "border-line"
  }`;

export function AddressField({
  defaultValues,
  error,
  detailError,
}: {
  defaultValues?: { zonecode?: string; address?: string; addressDetail?: string };
  error?: string;
  detailError?: string;
}) {
  const [zonecode, setZonecode] = useState(defaultValues?.zonecode ?? "");
  const [address, setAddress] = useState(defaultValues?.address ?? "");
  const [open, setOpen] = useState(false);
  const [loadError, setLoadError] = useState<string>();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const embedRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLInputElement>(null);
  const shownError = loadError ?? error;

  useEffect(() => {
    const dialog = dialogRef.current;
    const container = embedRef.current;
    if (!open || !dialog || !container) return;
    dialog.showModal();
    let cancelled = false;
    loadPostcode()
      .then((Postcode) => {
        if (cancelled) return;
        container.innerHTML = "";
        new Postcode({
          width: "100%",
          height: "100%",
          oncomplete(data) {
            setZonecode(data.zonecode);
            setAddress(fullAddress(data));
            setLoadError(undefined);
            setOpen(false);
            // 모달이 닫힌 뒤 세부 주소 입력으로 이동
            setTimeout(() => detailRef.current?.focus(), 0);
          },
        }).embed(container);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setLoadError(err.message);
        setOpen(false);
      });
    return () => {
      cancelled = true;
      dialog.close();
    };
  }, [open]);

  return (
    <fieldset aria-describedby={shownError ? "field-address-error" : undefined}>
      <legend className="block text-sm font-semibold">주소</legend>

      <div className="mt-2 flex gap-2">
        <input
          name="zonecode"
          value={zonecode}
          readOnly
          placeholder="우편번호"
          aria-label="우편번호"
          aria-invalid={shownError ? true : undefined}
          onClick={() => setOpen(true)}
          className={`${inputClass(shownError)} cursor-pointer bg-surface`}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-12 shrink-0 rounded-full bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-focus"
        >
          우편번호 검색
        </button>
      </div>
      <input
        name="address"
        value={address}
        readOnly
        placeholder="기본 주소"
        aria-label="기본 주소"
        aria-invalid={shownError ? true : undefined}
        onClick={() => setOpen(true)}
        className={`${inputClass(shownError)} mt-2 cursor-pointer bg-surface`}
      />
      <input
        ref={detailRef}
        name="addressDetail"
        defaultValue={defaultValues?.addressDetail}
        placeholder="세부 주소 (동·호수 등)"
        aria-label="세부 주소"
        autoComplete="address-line2"
        aria-invalid={detailError ? true : undefined}
        className={`${inputClass(detailError)} mt-2`}
      />

      {(shownError || detailError) && (
        <p id="field-address-error" className="mt-1.5 text-sm text-red-700">
          {shownError ?? detailError}
        </p>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)} // 바깥 클릭 시 닫기
        className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl bg-white p-0 backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-base font-semibold">우편번호 검색</h2>
          <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted hover:text-ink">
            닫기
          </button>
        </div>
        <div ref={embedRef} className="h-[min(70vh,480px)]" />
      </dialog>
    </fieldset>
  );
}
