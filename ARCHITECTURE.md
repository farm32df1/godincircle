# Architecture

공개 시장 예측 발언을 사후적으로 통계 분석하여 검증하는 데이터 서비스의 아키텍처 문서입니다.

---

## 1. 프로젝트 개요

**무엇을 하는가?**
공개 매체(예: YouTube)에서 등장한 시장 예측 발언을 수집하고, 사후적으로 실제 시장 가격을 비교하여 발언의 정확도/적중률을 통계적으로 시각화합니다.

**핵심 가치**
- 발언 시점·내용을 영구 기록(예측 vs 실제)
- 평가 기간(1일/3일/1주/2주/1개월)별 사후 가격 변화 자동 계산
- 사용자 의견조사(LONG/SHORT)와 실제 결과를 동시에 비교
- 시장(한국주식/미국주식/암호화폐)별 불일치율 통계

---

## 2. 기술 스택

| 계층 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router) + React 19 + TypeScript |
| 스타일 | Tailwind CSS v4 + shadcn/ui (Radix UI 기반) |
| DB | Supabase (PostgreSQL) + Row Level Security |
| 캐시/Rate Limit | Upstash Redis (Serverless) |
| 인증 | bcryptjs + httpOnly 쿠키 세션 |
| 검증 | Zod |
| 차트 | Recharts, lightweight-charts |
| 호스팅 | Vercel (Serverless Functions + Edge Middleware) |

---

## 3. 디렉토리 구조

```
src/
├── app/
│   ├── (public)/              # 공개 페이지 라우트 그룹
│   │   ├── page.tsx           # 홈 대시보드 (통계 요약 + 최신 예측)
│   │   ├── vote/              # 활성 예측 의견조사
│   │   ├── charts/            # 예측 vs 실제 비교 차트
│   │   ├── history/           # 전체 예측 기록 테이블
│   │   ├── privacy/           # 개인정보 처리방침
│   │   └── terms/             # 서비스 이용약관
│   ├── admin/                 # 관리자 라우트 (인증 필요)
│   │   ├── page.tsx           # 로그인 진입점
│   │   └── dashboard/         # 예측 등록 / 결과 기록
│   ├── api/
│   │   ├── predictions/       # 예측 조회
│   │   ├── votes/             # 의견조사 집계 + 등록
│   │   ├── outcomes/          # 결과 기록 (관리자)
│   │   ├── stats/             # 시장별 불일치율 통계
│   │   ├── market-data/       # 외부 시세 프록시
│   │   └── admin/             # 인증 / 예측 CRUD
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── vote/                  # VoteCard (낙관적 UI + 폴링)
│   ├── admin/                 # LoginForm, PredictionForm, OutcomeForm
│   ├── charts/                # PredictionChart, AccuracyTimeline
│   ├── layout/                # Header, Footer
│   └── ui/                    # shadcn/ui 기본 컴포넌트
├── lib/
│   ├── supabase/              # client / server / admin 인스턴스
│   ├── security.ts            # IP 해싱, 입력 정제, 토큰 생성
│   ├── validators.ts          # Zod 스키마 모음
│   ├── admin-auth.ts          # 세션 검증
│   ├── market-data.ts         # 외부 시세 수집
│   └── utils.ts               # cn (Tailwind merge)
├── constants/                 # markets, site
└── types/database.ts          # 도메인 타입 정의

middleware.ts                  # CSP / Rate Limit / CSRF / Admin Guard
```

---

## 4. 도메인 모델

### 핵심 엔티티

| 엔티티 | 역할 |
|--------|------|
| `predictions` | 발언 기록 (시그널, 시장, 자산, 발언 요약) |
| `market_outcomes` | 평가 기간별 실제 가격 결과 (예측 시 가격 → 결과 시 가격) |
| `votes` | 사용자 의견조사 (IP 해시 기반 1인 1표) |
| `admin_sessions` | 관리자 세션 토큰 (24h 만료) |

### 파생 뷰

- `vote_counts`: 예측별 LONG/SHORT 집계
- `accuracy_stats`: 시장×기간별 불일치율(`is_contrary` 비율)

### 열거형

```ts
Signal           = "bullish" | "bearish"
MarketType       = "kr_stock" | "us_stock" | "crypto"
Direction        = "up" | "down" | "flat"
VoteType         = "long" | "short"
EvaluationPeriod = "1d" | "3d" | "1w" | "2w" | "1m"
```

---

## 5. 데이터 흐름

### 5.1 예측 등록 (관리자)
```
관리자 → POST /api/admin/predictions
  → Zod 검증 (validators.ts)
  → 동일 자산의 기존 활성 예측 자동 비활성화
  → predictions 테이블 INSERT
  → youtube_video_id 생성 컬럼 자동 추출
```

### 5.2 의견조사 (사용자)
```
사용자 → POST /api/votes
  → IP → SHA256(salt) 해시 (security.ts hashIP)
  → votes UPSERT (UNIQUE: prediction_id + ip_hash)
  → vote_counts 뷰로 집계 반환
  → 클라이언트는 30초 간격 폴링으로 갱신
```

### 5.3 결과 기록 (관리자)
```
관리자 → POST /api/outcomes
  → 예측 시 가격 / 결과 시 가격 입력
  → price_change_percent 자동 계산 (생성 컬럼)
  → actual_direction 자동 판정 (up/down/flat)
  → is_contrary 자동 계산 (signal과 actual_direction 비교)
  → predictions.outcome_resolved = TRUE
  → accuracy_stats 뷰 자동 업데이트
```

### 5.4 통계/차트 표시 (공개)
```
GET /api/stats          → 전체/시장별 불일치율 (300s 캐시)
GET /api/predictions    → 페이지네이션 조회 (60s 캐시)
GET /api/market-data    → 외부 시세 프록시 (티커 화이트리스트)
```

---

## 6. 보안 아키텍처

다층 방어(Defense in Depth) 구조로 설계되었습니다.

### 6.1 Edge 미들웨어 (`middleware.ts`)

| 메커니즘 | 동작 |
|----------|------|
| **CSP nonce** | 요청별 nonce 생성, `strict-dynamic`으로 인라인 스크립트 차단 |
| **일일 글로벌 예산** | Redis 카운터로 하루 API 요청 상한 강제, 초과 시 503 |
| **Rate Limiting** | `/api/*` 30/분, `/api/votes` 5/분, `/api/admin/auth` 5/5분 |
| **CSRF** | mutating 요청의 Origin/Host 호스트 일치 검증 |
| **CORS** | `ALLOWED_ORIGINS` 화이트리스트만 허용 |
| **Admin Guard** | `/admin/dashboard`·`/api/admin/predictions`·`/api/outcomes` 세션 쿠키 강제 |
| **보안 헤더** | `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Permissions-Policy`, `Referrer-Policy` |
| **Fail-Close** | Redis 장애 시 mutating 요청 503으로 차단 |

### 6.2 입력 검증 / 정제 (`lib/`)

| 모듈 | 역할 |
|------|------|
| `validators.ts` | Zod 스키마로 모든 API 입력 타입·길이 검증 |
| `security.ts` | XSS 방지 sanitize, YouTube URL 정규식 검증, 세션 토큰 생성 |
| `security.ts/hashIP` | IP를 SHA256(IP + salt)로 일방향 해시 (개인정보 비식별화) |

### 6.3 인증

- 비밀번호: bcrypt (cost 12) 해시 비교
- 세션: DB 기반 토큰, 24h 만료, `httpOnly + secure + sameSite=lax` 쿠키
- 무차별 대입 방지: 인증 엔드포인트 5분당 5회 제한

### 6.4 DB 계층 (Row Level Security)

| 테이블 | 정책 |
|--------|------|
| `predictions` | 공개 SELECT, `service_role`만 쓰기 |
| `market_outcomes` | 공개 SELECT, `service_role`만 쓰기 |
| `votes` | `service_role` 전용 (anon 직접 접근 차단) |
| `admin_sessions` | `service_role` 전용 |

또한 모든 텍스트 컬럼에 `CHECK length()` 제약을 두어 DoS/저장소 폭증 방지.

### 6.5 비용 폭탄 방지

- **함수 실행 시간 제한**: API 10s / Middleware 5s (`vercel.json`)
- **일일 API 예산**: 환경변수 기반 글로벌 차단
- **Cache-Control**: ISR/HTTP 캐시로 외부 시세 API 호출 최소화

---

## 7. 클라이언트 렌더링 전략

| 페이지 | 렌더링 |
|--------|--------|
| 홈 / 차트 / 히스토리 | Server Component + ISR (60–300s) |
| 의견조사 | Client Component + 30s 폴링 + 낙관적 업데이트 |
| 관리자 대시보드 | 서버에서 세션 검증 후 Client Component 마운트 |

차트(Recharts)는 무거운 의존성을 가지므로 클라이언트 전용으로 격리.

---

## 8. 외부 의존성

| 서비스 | 용도 | 무료 티어 한계점 |
|--------|------|-----------------|
| Supabase | PostgreSQL + RLS | DB 500MB, 대역폭 2GB |
| Upstash Redis | Rate Limit + Daily Counter | 일 10K 커맨드 |
| CoinGecko | 암호화폐 시세 | 월 10K 호출 |
| Alpha Vantage | 주식 시세 | 일 25 호출 |
| Vercel | Serverless 호스팅 + Edge | 월 100GB / 100h |

캐싱 계층 (`stale-while-revalidate`)으로 외부 API 호출량을 큰 폭으로 절감.

---

## 9. 환경변수 (이름만)

운영을 위해 필요한 환경변수 키 목록은 `.env.example` 또는 별도 운영 가이드를 참고하세요. 본 문서에는 값 예시를 포함하지 않습니다.

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
ADMIN_PASSWORD_HASH
ADMIN_SESSION_SECRET
COINGECKO_API_KEY
ALPHA_VANTAGE_API_KEY
ALLOWED_ORIGINS
DAILY_API_BUDGET
```

---

## 10. 설계 결정 요약

- **App Router 채택**: Server Component로 SEO/초기 렌더 성능 확보, 차트만 Client 격리
- **Edge Middleware**에 보안 로직 집중: 모든 요청이 라우트 핸들러 도달 전 검증
- **RLS + service_role 분리**: 클라이언트는 anon 키로만 read-only, 쓰기는 서버에서만
- **IP 해시 저장**: 개인정보 보호 + 1인 1표 보장 양립
- **생성 컬럼 적극 사용**: `youtube_video_id`, `price_change_percent`로 일관성 자동 보장
- **Fail-Close 정책**: 보호 인프라 장애 시 mutating 요청은 거부하여 무방비 상태 회피
