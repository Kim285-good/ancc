"use client";

import { useActionState, useTransition } from "react";
import { addMyVehicle, removeMyVehicle } from "@/lib/account/actions";

type Vehicle = { plate: string; model?: string; color?: string };

const input =
  "mt-2 block h-12 w-full rounded-xl border bg-white px-4 text-base outline-none transition focus:border-accent-focus focus:ring-2 focus:ring-accent-focus/20";

/** 12가3456 → 12가 3456 (읽기 좋게) */
const formatPlate = (p: string) => p.replace(/^(.*[가-힣])(\d{4})$/, "$1 $2");

/** 마이페이지 > 내 차량: 목록 + 추가 */
export function Vehicles({ vehicles, max }: { vehicles: Vehicle[]; max: number }) {
  const [state, action, pending] = useActionState(addMyVehicle, undefined);
  const [removing, startRemove] = useTransition();
  const values = state?.values ?? { plate: "", model: "", color: "" };
  const errors = state?.errors ?? {};
  const full = vehicles.length >= max;

  return (
    <div className="space-y-6">
      {vehicles.length === 0 ? (
        <p className="rounded-xl bg-surface px-4 py-6 text-center text-sm text-muted">등록된 차량이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {vehicles.map((v) => (
            <li key={v.plate} className="flex items-center gap-4 px-4 py-3.5">
              <span className="rounded-lg border-2 border-ink px-2.5 py-1 text-[17px] font-semibold tracking-wide tabular-nums">{formatPlate(v.plate)}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted">{[v.model, v.color].filter(Boolean).join(" · ") || "차종 미입력"}</span>
              <button
                type="button"
                disabled={removing}
                onClick={() => {
                  if (!confirm(`${formatPlate(v.plate)} 차량을 삭제할까요?`)) return;
                  startRemove(() => removeMyVehicle(v.plate));
                }}
                className="shrink-0 text-sm text-red-700 hover:underline disabled:opacity-50"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}

      {full ? (
        <p className="text-sm text-muted">차량은 최대 {max}대까지 등록할 수 있습니다. 바꾸시려면 기존 차량을 삭제해 주세요.</p>
      ) : (
        // key: 추가에 성공하면 입력칸을 비웁니다
        <form key={state?.added ? `added-${vehicles.length}` : "form"} action={action} noValidate className="space-y-4">
          {state?.message && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              {state.message}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-[1.3fr_1fr_0.8fr]">
            <div>
              <label htmlFor="v-plate" className="block text-sm font-semibold">
                차량 번호
              </label>
              <input
                id="v-plate"
                name="plate"
                required
                maxLength={12}
                autoComplete="off"
                placeholder="12가 3456"
                defaultValue={values.plate}
                aria-invalid={errors.plate ? true : undefined}
                aria-describedby={errors.plate ? "v-plate-error" : undefined}
                className={`${input} ${errors.plate ? "border-red-600" : "border-line"}`}
              />
              {errors.plate && (
                <p id="v-plate-error" className="mt-1.5 text-sm text-red-700">
                  {errors.plate}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="v-model" className="block text-sm font-semibold">
                차종 <span className="font-normal text-muted">(선택)</span>
              </label>
              <input id="v-model" name="model" maxLength={30} placeholder="예) 쏘나타" defaultValue={values.model} className={`${input} ${errors.model ? "border-red-600" : "border-line"}`} />
              {errors.model && <p className="mt-1.5 text-sm text-red-700">{errors.model}</p>}
            </div>
            <div>
              <label htmlFor="v-color" className="block text-sm font-semibold">
                색상 <span className="font-normal text-muted">(선택)</span>
              </label>
              <input id="v-color" name="color" maxLength={20} placeholder="예) 흰색" defaultValue={values.color} className={`${input} ${errors.color ? "border-red-600" : "border-line"}`} />
              {errors.color && <p className="mt-1.5 text-sm text-red-700">{errors.color}</p>}
            </div>
          </div>
          <button type="submit" disabled={pending} className="h-11 rounded-full bg-accent px-[22px] text-[15px] text-white hover:bg-accent-focus disabled:opacity-60">
            {pending ? "등록 중…" : "차량 등록"}
          </button>
        </form>
      )}
    </div>
  );
}
