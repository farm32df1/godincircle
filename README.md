# God In Circle

공개 시장 예측 발언을 사후적으로 통계 분석하여 검증하는 데이터 서비스입니다.

YouTube 등 공개 매체에서 등장한 시장 전망 발언을 기록하고, 평가 기간(1일/3일/1주/2주/1개월)별 실제 시장 가격과 비교하여 정확도/불일치율을 시각화합니다.

---

## 기술 스택

- **프레임워크**: Next.js 16 (App Router) + React 19 + TypeScript
- **UI**: Tailwind CSS v4 + shadcn/ui
- **DB**: Supabase (PostgreSQL + RLS)
- **캐시 / Rate Limit**: Upstash Redis
- **차트**: Recharts, lightweight-charts
- **호스팅**: Vercel

---

## 주요 기능

| 영역 | 설명 |
|------|------|
| 홈 대시보드 | 시장별 불일치율 요약, 활성 예측, 최근 검증 기록 |
| 의견조사 | 활성 예측에 대한 LONG/SHORT 투표 (IP 해시 기반 1인 1표) |
| 차트 | 예측 시그널 vs 실제 가격 변동 비교, 누적 불일치율 추이 |
| 히스토리 | 전체 예측 기록과 평가 기간별 결과 |
| 관리자 | 예측 등록 / 결과 기록 (인증 필요) |

---

## 보안 설계

다층 방어 구조로 설계되어 있습니다.

- **Edge 미들웨어**: CSP nonce, Rate Limiting (API/투표/인증 별도), CSRF, Admin Guard
- **일일 글로벌 API 예산**: Redis 카운터로 비용 폭탄 방지
- **개인정보 비식별화**: IP를 SHA256(salt) 해시로만 저장
- **DB Row Level Security**: 클라이언트는 anon 키로 read-only, 쓰기는 service_role만
- **bcrypt 인증**: 관리자 비밀번호는 cost 12 해시 비교, 24h 세션 토큰
- **입력 검증**: Zod 스키마 + 길이 제약 + XSS sanitize

상세 내용은 [ARCHITECTURE.md](./ARCHITECTURE.md) 를 참고하세요.

---

## 로컬 개발

```bash
# 의존성 설치
npm install

# 환경변수 설정 (.env.local 생성, 키 목록은 ARCHITECTURE.md 9장 참고)
cp .env.example .env.local

# 개발 서버 실행
npm run dev
```

http://localhost:3000

---

## 문서

- [ARCHITECTURE.md](./ARCHITECTURE.md) — 디렉토리 구조, 데이터 모델, 데이터 흐름, 보안 아키텍처

---

## 라이선스

Private project. All rights reserved.
