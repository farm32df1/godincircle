import { SITE } from "@/constants/site";

export const metadata = {
  title: `개인정보처리방침 | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-bold">개인정보처리방침</h1>
      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          시행일: 2025년 3월 1일
        </p>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            1. 개인정보의 처리 목적
          </h2>
          <p>
            {SITE.domain}(이하 &quot;사이트&quot;)은 다음의 목적을 위하여
            개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의
            용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 별도의
            동의를 받는 등 필요한 조치를 이행할 예정입니다.
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>의견조사 서비스 제공 시 중복 참여 방지</li>
            <li>서비스 이용 통계 및 부정 이용 방지</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            2. 처리하는 개인정보의 항목
          </h2>
          <p>사이트는 다음의 개인정보 항목을 처리하고 있습니다.</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>
              <strong>IP 주소의 비가역적 해시값</strong>: 의견조사 중복 참여
              방지 목적으로 IP 주소를 SHA-256 알고리즘으로 일방향 해시
              처리하여 저장합니다. 원본 IP 주소는 저장하지 않으며, 해시값으로부터
              원본 IP 주소를 복원할 수 없습니다.
            </li>
          </ul>
          <p className="mt-2">
            사이트는 이용자의 이름, 이메일, 전화번호 등 직접적인 개인 식별
            정보를 수집하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            3. 개인정보의 처리 및 보유 기간
          </h2>
          <p>
            IP 해시값은 해당 의견조사 대상이 종료된 후에도 통계적 무결성을
            위해 보관될 수 있으며, 서비스 종료 시 지체 없이 파기합니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            4. 개인정보의 제3자 제공
          </h2>
          <p>
            사이트는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만,
            법령에 의하여 요구되는 경우에는 관련 법령에 따라 제공할 수
            있습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            5. 개인정보의 안전성 확보 조치
          </h2>
          <ul className="list-inside list-disc space-y-1">
            <li>IP 주소의 비가역적 해시 처리 (SHA-256 + salt)</li>
            <li>전송 구간 SSL/TLS 암호화</li>
            <li>데이터베이스 접근 권한 제한 (Row Level Security)</li>
            <li>API 요청 속도 제한 (Rate Limiting)</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            6. 쿠키의 사용
          </h2>
          <p>
            사이트는 관리자 인증 목적으로만 쿠키를 사용합니다. 일반 이용자의
            브라우저에는 쿠키를 저장하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            7. 개인정보 보호책임자
          </h2>
          <p>
            개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와
            관련한 이용자의 불만처리 및 피해구제를 위하여 아래와 같이
            개인정보 보호책임자를 지정하고 있습니다.
          </p>
          <p className="mt-2">
            문의: admin@{SITE.domain}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            8. 정보주체의 권리·의무 및 행사방법
          </h2>
          <p>
            이용자는 개인정보주체로서 다음과 같은 권리를 행사할 수 있습니다.
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>개인정보 처리 정지 요구</li>
            <li>개인정보 삭제 요구</li>
          </ul>
          <p className="mt-2">
            다만, 본 사이트는 비가역적 해시값만 저장하므로 특정 이용자의
            데이터를 식별하여 삭제하는 것이 기술적으로 제한될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            9. 개인정보처리방침의 변경
          </h2>
          <p>
            이 개인정보처리방침은 시행일로부터 적용되며, 변경 사항이 있는
            경우 사이트를 통해 공지합니다.
          </p>
        </section>
      </div>
    </div>
  );
}
