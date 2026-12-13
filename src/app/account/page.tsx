import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { socialProviders } from "@/auth";
import { memberPhotoPath } from "@/lib/auth/photo";
import { requireUser } from "@/lib/auth/session";
import { getPendingEmail } from "@/lib/auth/tokens";
import { getUser, needsEmailVerification } from "@/lib/auth/users";
import { DeleteAccount } from "./DeleteAccount";
import { LinkedAccounts } from "./LinkedAccounts";
import { PasswordForm } from "./PasswordForm";
import { ProfileForm } from "./ProfileForm";
import { Vehicles } from "./Vehicles";
import { VerifyEmailNotice } from "./VerifyEmailNotice";
import { MAX_VEHICLES } from "@/lib/auth/profile";

export const metadata: Metadata = { title: "마이페이지" };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <div className="container-page py-16 md:py-24">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">마이페이지</h1>
        {/* 로그인 정보·쿼리를 읽으므로 요청 시점에 Suspense 안에서 렌더링합니다 */}
        <Suspense fallback={<div className="mt-10 h-[600px] rounded-2xl bg-surface" />}>
          <AccountContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

const PROVIDER_NAMES: Record<string, string> = { kakao: "카카오", naver: "네이버", google: "Google" };

function noticeFrom(sp: Record<string, string | string[] | undefined>) {
  if (sp.verified === "1") return { ok: true, text: "이메일 인증이 완료되었습니다." };
  if (sp.verified === "changed") return { ok: true, text: "이메일이 변경되었습니다." };
  if (sp.verified === "taken") return { ok: false, text: "이미 다른 회원이 사용 중인 이메일이라 변경하지 못했습니다." };
  if (sp.verified === "0") return { ok: false, text: "인증 링크가 만료되었거나 잘못되었습니다. 인증 메일을 다시 받아 주세요." };
  if (typeof sp.linked === "string") return { ok: true, text: `${PROVIDER_NAMES[sp.linked] ?? sp.linked} 계정이 연결되었습니다.` };
  if (sp.unlinked === "1") return { ok: true, text: "계정 연결을 해제했습니다." };
  if (sp.error === "AccountInUse") return { ok: false, text: "이미 다른 회원에게 연결된 소셜 계정입니다." };
}

async function AccountContent({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const me = await requireUser("/account");
  const doc = await getUser(me.id);
  if (!doc) redirect("/login");
  const pendingEmail = await getPendingEmail(me.id);
  const notice = noticeFrom(await searchParams);

  const linked = new Set(doc.accounts.map((a) => a.provider));
  const providers = socialProviders
    .filter((p) => p.enabled || linked.has(p.id))
    .map((p) => ({ id: p.id, name: PROVIDER_NAMES[p.id] ?? p.id, linked: linked.has(p.id), enabled: p.enabled }));

  return (
    <div className="mt-10 space-y-8">
      {notice && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-accent-soft text-accent" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      {pendingEmail ? (
        <VerifyEmailNotice key={pendingEmail} email={pendingEmail} change />
      ) : (
        doc.email && needsEmailVerification(doc) && <VerifyEmailNotice key={doc.email} email={doc.email} />
      )}

      <Card title="회원 정보">
        <ProfileForm
          values={{
            name: doc.name,
            email: doc.email ?? "",
            phone: doc.phone ?? "",
            birthDate: doc.birthDate ?? "",
            gender: doc.gender ?? "",
            position: doc.position ?? "",
            mokjang: doc.mokjang ?? "",
            zonecode: doc.address?.zonecode ?? "",
            address: doc.address?.address ?? "",
            addressDetail: doc.address?.detail ?? "",
          }}
          currentPhotoUrl={doc.photo ? memberPhotoPath(me.id, doc.photo) : undefined}
        />
      </Card>

      <Card title="내 차량" description={`교회 주차 안내를 위해 타고 오시는 차량을 등록해 주세요. (최대 ${MAX_VEHICLES}대)`}>
        <Vehicles vehicles={(doc.vehicles ?? []).map(({ plate, model, color }) => ({ plate, model, color }))} max={MAX_VEHICLES} />
      </Card>

      <Card
        title={doc.passwordHash ? "비밀번호 변경" : "비밀번호 설정"}
        description={doc.passwordHash ? undefined : "비밀번호를 설정하면 소셜 로그인 없이 이메일로도 로그인할 수 있습니다."}
      >
        <PasswordForm hasPassword={Boolean(doc.passwordHash)} />
      </Card>

      {providers.length > 0 && (
        <Card title="소셜 계정 연결" description="연결해 두면 해당 계정으로도 로그인할 수 있습니다.">
          <LinkedAccounts providers={providers} />
        </Card>
      )}

      <Card title="회원 탈퇴" description="탈퇴하면 회원 정보와 증명사진이 바로 삭제되며 되돌릴 수 없습니다.">
        <DeleteAccount needsPassword={Boolean(doc.passwordHash)} />
      </Card>
    </div>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-6 md:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
