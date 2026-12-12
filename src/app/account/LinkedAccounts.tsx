import { ConfirmForm } from "@/components/ConfirmForm";
import type { SocialProviderId } from "@/auth";
import { linkSocial, unlinkSocial } from "@/lib/account/actions";

type ProviderRow = { id: SocialProviderId; name: string; linked: boolean; enabled: boolean };

export function LinkedAccounts({ providers }: { providers: ProviderRow[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {providers.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className={`text-sm ${p.linked ? "text-accent" : "text-muted"}`}>{p.linked ? "연결됨" : "연결 안 됨"}</p>
          </div>
          {p.linked ? (
            <ConfirmForm
              action={unlinkSocial}
              hidden={{ provider: p.id }}
              trigger="연결 해제"
              triggerClassName="h-10 rounded-xl border border-line bg-white px-4 text-sm font-semibold transition hover:bg-surface"
              title={`${p.name} 연결을 해제할까요?`}
              description={`해제하면 ${p.name} 계정으로 로그인할 수 없습니다.`}
              confirmLabel="해제"
            />
          ) : (
            p.enabled && (
              <form action={linkSocial.bind(null, p.id)}>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-focus"
                >
                  연결하기
                </button>
              </form>
            )
          )}
        </li>
      ))}
    </ul>
  );
}
