/** [필수] 개인정보 수집·이용 동의 체크박스 (이메일 가입·소셜 가입 공통) */
export function PrivacyAgree({ error }: { error?: string }) {
  return (
    <div className="rounded-xl bg-surface p-4">
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          name="agree"
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
          aria-describedby="agree-detail"
          aria-invalid={error ? true : undefined}
        />
        <span className="font-semibold">[필수] 개인정보 수집·이용에 동의합니다</span>
      </label>
      <details id="agree-detail" className="mt-2 pl-8 text-sm text-muted">
        <summary className="cursor-pointer">내용 보기</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>수집 항목: 이름, 이메일, 생년월일, 성별, 직분, 소속 목장, 휴대폰 번호, 주소, 증명사진(선택)</li>
          <li>이용 목적: 교인 확인 및 회원 관리, 교회 소식 안내</li>
          <li>보유 기간: 회원 탈퇴 시까지</li>
        </ul>
      </details>
      {error && <p className="mt-2 pl-8 text-sm text-red-700">{error}</p>}
    </div>
  );
}
