import { socialProviders } from "@/auth";
import { socialLogin } from "@/lib/auth/actions";

const styles: Record<string, string> = {
  kakao: "bg-[#FEE500] text-black/85 hover:brightness-95",
  naver: "bg-[#03C75A] text-white hover:brightness-95",
  google: "border border-line bg-white text-ink hover:bg-surface",
};

/**
 * 켜져 있는 소셜 로그인 버튼만 보여줍니다 (서버 컴포넌트)
 * placement: 이메일 폼의 위(top)에 두는지 아래(bottom)에 두는지. '또는' 구분선이 폼 쪽에 붙습니다.
 */
export function SocialButtons({ placement = "bottom" }: { placement?: "top" | "bottom" }) {
  const enabled = socialProviders.filter((p) => p.enabled);
  if (enabled.length === 0) return null;

  const divider = (
    <div className="my-8 flex items-center gap-4 text-sm text-muted">
      <span className="h-px flex-1 bg-line" />
      또는
      <span className="h-px flex-1 bg-line" />
    </div>
  );

  return (
    <div>
      {placement === "bottom" && divider}
      <div className="space-y-3">
        {enabled.map((p) => (
          <form key={p.id} action={socialLogin.bind(null, p.id)}>
            <button type="submit" className={`h-12 w-full rounded-xl text-base font-semibold transition ${styles[p.id]}`}>
              {p.label}
            </button>
          </form>
        ))}
      </div>
      <p className="mt-4 text-center text-xs leading-relaxed text-muted">
        소셜 계정으로 처음 로그인하면
        <br />
        추가 정보를 입력한 뒤 가입이 완료됩니다.
      </p>
      {placement === "top" && divider}
    </div>
  );
}
