export const SITE = {
  name: "God In Circle",
  domain: "godincircle.com",
  url: "https://godincircle.com",
  description:
    "공개 시장 예측 발언의 사후 검증 데이터를 제공하는 통계 서비스입니다",
  tagline: "공개 시장 예측, 데이터로 검증합니다",
  disclaimer:
    "본 사이트는 공개된 시장 예측 발언을 사후적으로 통계 분석하는 서비스이며, 투자 자문·권유·추천이 아닙니다. 모든 투자 판단과 그에 따른 손익은 투자자 본인에게 있습니다.",
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "대시보드" },
  { href: "/charts", label: "차트" },
  { href: "/vote", label: "의견조사" },
  { href: "/history", label: "히스토리" },
] as const;

export const LEGAL_ITEMS = [
  { href: "/privacy", label: "개인정보처리방침" },
  { href: "/terms", label: "이용약관" },
] as const;
