import { SITE } from "@/constants/site";

export const metadata = {
  title: `이용약관 | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-bold">이용약관 및 면책고지</h1>
      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          시행일: 2025년 3월 1일
        </p>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제1조 (목적)
          </h2>
          <p>
            본 약관은 {SITE.domain}(이하 &quot;사이트&quot;)이 제공하는
            서비스의 이용과 관련하여 사이트와 이용자 간의 권리, 의무 및
            책임사항 등을 규정함을 목적으로 합니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제2조 (서비스의 성격 및 면책)
          </h2>
          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <p className="font-medium text-foreground">
              중요 면책 고지
            </p>
            <ul className="mt-2 list-inside list-disc space-y-2">
              <li>
                본 사이트는 <strong>공개적으로 게시된 시장 예측 발언</strong>을
                사후적으로 실제 시장 데이터와 비교·통계 분석하는 서비스입니다.
              </li>
              <li>
                본 사이트는 <strong>투자 자문, 투자 권유, 매매 추천을 하지
                않습니다</strong>. 자본시장과 금융투자업에 관한 법률에 따른
                투자자문업 또는 투자일임업에 해당하지 않습니다.
              </li>
              <li>
                본 사이트의 모든 데이터, 통계, 차트는 정보 제공 목적이며,
                이를 근거로 한 <strong>모든 투자 판단과 그에 따른 손익은
                전적으로 이용자 본인에게</strong> 있습니다.
              </li>
              <li>
                본 사이트에 표시되는 데이터는 수기로 입력되며, 정확성을
                보장하지 않습니다. 시장 데이터는 외부 API를 통해 제공되며
                지연이 있을 수 있습니다.
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제3조 (분석 대상 발언에 관한 고지)
          </h2>
          <ul className="list-inside list-disc space-y-2">
            <li>
              본 사이트가 분석 대상으로 삼는 발언은 해당 발언자가 자발적으로
              공개 매체(YouTube 등)를 통해 불특정 다수에게 공개한 시장 예측
              의견입니다.
            </li>
            <li>
              공인의 공개 발언에 대한 사후적 사실 비교·통계 분석은 공적
              관심사에 대한 정당한 논평 및 비평의 범위에 해당합니다.
            </li>
            <li>
              본 사이트는 특정인의 인격을 비하하거나 모욕할 의도가 없으며,
              오직 객관적 데이터 비교만을 제공합니다. 분석 결과에 대한 가치
              판단은 이용자의 몫입니다.
            </li>
            <li>
              발언자 또는 권리자가 게시 중단을 요청할 경우, 사이트는 합리적인
              기간 내에 해당 내용의 삭제 또는 수정 조치를 취합니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제4조 (의견조사 서비스)
          </h2>
          <ul className="list-inside list-disc space-y-2">
            <li>
              사이트에서 제공하는 의견조사 기능은 이용자의 시장 전망에 대한
              단순 여론 조사이며, 투자 권유 또는 집단적 매매 유도가 아닙니다.
            </li>
            <li>
              의견조사 결과는 참여자의 단순 의견 분포를 나타내며, 이를 투자
              근거로 활용해서는 안 됩니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제5조 (지적재산권)
          </h2>
          <ul className="list-inside list-disc space-y-2">
            <li>
              사이트는 분석 대상 영상의 YouTube 임베드 기능을 사용하며,
              이는 YouTube의 서비스 약관에서 허용하는 범위입니다.
            </li>
            <li>
              사이트의 통계, 차트, 분석 결과물에 대한 저작권은 사이트
              운영자에게 있습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제6조 (서비스 이용 제한)
          </h2>
          <p>
            사이트는 다음의 경우 서비스 이용을 제한할 수 있습니다.
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>자동화된 도구를 이용한 대량 요청</li>
            <li>서비스의 정상적 운영을 방해하는 행위</li>
            <li>사이트의 데이터를 무단 크롤링 또는 재배포하는 행위</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제7조 (책임 제한)
          </h2>
          <ul className="list-inside list-disc space-y-2">
            <li>
              사이트는 천재지변, 서비스 장애, 외부 API 오류 등 불가항력으로
              인한 서비스 중단에 대해 책임을 지지 않습니다.
            </li>
            <li>
              사이트는 이용자가 사이트의 정보를 이용하여 행한 투자 행위의
              결과에 대해 어떠한 책임도 지지 않습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제8조 (게시 중단 요청)
          </h2>
          <p>
            발언자 본인 또는 정당한 권리자는 아래 연락처로 게시 중단을
            요청할 수 있으며, 사이트는 요청을 검토한 후 합리적인 기간 내에
            적절한 조치를 취합니다.
          </p>
          <p className="mt-2">
            문의: admin@{SITE.domain}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">
            제9조 (약관의 변경)
          </h2>
          <p>
            본 약관은 관련 법령에 위배되지 않는 범위에서 변경될 수 있으며,
            변경된 약관은 사이트를 통해 공지합니다.
          </p>
        </section>
      </div>
    </div>
  );
}
