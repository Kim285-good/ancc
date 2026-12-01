import { Field } from "@/components/auth/AuthCard";
import { ConfirmForm } from "@/components/ConfirmForm";
import { deleteMyAccount } from "@/lib/account/actions";

export function DeleteAccount({ needsPassword }: { needsPassword: boolean }) {
  return (
    <ConfirmForm
      action={deleteMyAccount}
      trigger="회원 탈퇴"
      triggerClassName="h-11 rounded-xl border border-red-200 bg-white px-5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
      title="정말 탈퇴하시겠습니까?"
      description="회원 정보와 증명사진이 바로 삭제되며 되돌릴 수 없습니다."
      confirmLabel="탈퇴하기"
      danger
    >
      {needsPassword ? (
        <Field label="비밀번호 확인" name="password" type="password" autoComplete="current-password" required />
      ) : (
        <Field label="확인을 위해 '탈퇴합니다'를 입력해 주세요" name="confirmText" autoComplete="off" required placeholder="탈퇴합니다" />
      )}
    </ConfirmForm>
  );
}
