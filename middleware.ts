import { NextResponse, type NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// 일일 글로벌 요청 예산 (이 수를 넘으면 API 전체 차단)
const DAILY_API_BUDGET = parseInt(process.env.DAILY_API_BUDGET ?? "5000", 10);

function createRedis() {
  try {
    return Redis.fromEnv();
  } catch {
    return null;
  }
}

function createRateLimiters(redis: Redis) {
  return {
    api: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "60 s"),
      prefix: "godincircle:api",
    }),
    vote: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "60 s"),
      prefix: "godincircle:vote",
    }),
    auth: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(5, "300 s"),
      prefix: "godincircle:auth",
    }),
  };
}

const redis = createRedis();
const rateLimiters = redis ? createRateLimiters(redis) : null;

// 일일 글로벌 예산 체크 (Redis 카운터 사용)
async function checkDailyBudget(): Promise<boolean> {
  if (!redis) return true; // Redis 없으면 per-IP rate limit이 대신 방어
  try {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const key = `godincircle:daily_budget:${today}`;
    const count = await redis.incr(key);
    if (count === 1) {
      // 첫 요청이면 자정에 만료되도록 TTL 설정 (최대 24시간)
      await redis.expire(key, 86400);
    }
    return count <= DAILY_API_BUDGET;
  } catch {
    return true; // Redis 장애 시 per-IP rate limit에 의존
  }
}

function getClientIP(request: NextRequest): string {
  // Vercel은 x-real-ip에 실제 클라이언트 IP를 설정 (스푸핑 불가)
  // x-forwarded-for는 클라이언트가 조작 가능하므로 최후 수단으로만 사용
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "127.0.0.1"
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getClientIP(request);

  // CSP nonce
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https://img.youtube.com https://i.ytimg.com data: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src https://www.youtube.com",
    "connect-src 'self' https://*.supabase.co",
    "upgrade-insecure-requests",
  ].join("; ");

  // 일일 글로벌 요청 예산 체크 (API 전체)
  if (pathname.startsWith("/api/")) {
    const withinBudget = await checkDailyBudget();
    if (!withinBudget) {
      return new NextResponse(
        JSON.stringify({ error: "Daily request budget exceeded" }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // Rate Limiting for API routes
  if (pathname.startsWith("/api/")) {
    if (!rateLimiters) {
      // Redis 미설정 시 mutating 요청은 차단 (fail-close)
      if (["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
        return new NextResponse(
          JSON.stringify({ error: "Service temporarily unavailable" }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        );
      }
    } else {
      let limiter = rateLimiters.api;
      if (pathname.startsWith("/api/votes")) {
        limiter = rateLimiters.vote;
      } else if (pathname.startsWith("/api/admin/auth")) {
        limiter = rateLimiters.auth;
      }

      try {
        const { success, limit, remaining, reset } = await limiter.limit(ip);

        if (!success) {
          return new NextResponse(
            JSON.stringify({ error: "Too Many Requests" }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "X-RateLimit-Limit": limit.toString(),
                "X-RateLimit-Remaining": remaining.toString(),
                "X-RateLimit-Reset": reset.toString(),
                "Retry-After": Math.ceil(
                  (reset - Date.now()) / 1000
                ).toString(),
              },
            }
          );
        }
      } catch {
        // Redis 런타임 장애 시 mutating 요청 차단
        if (["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
          return new NextResponse(
            JSON.stringify({ error: "Service temporarily unavailable" }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        }
      }
    }
  }

  // CORS preflight
  if (pathname.startsWith("/api/") && request.method === "OPTIONS") {
    const origin = request.headers.get("origin");
    const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "").split(",");

    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigins.includes(origin ?? "")
          ? origin!
          : "",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization, X-CSRF-Token",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  // CSRF for mutating requests
  if (
    pathname.startsWith("/api/") &&
    ["POST", "PUT", "DELETE", "PATCH"].includes(request.method)
  ) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");

    if (!origin || !host) {
      return new NextResponse(
        JSON.stringify({ error: "Missing origin header" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return new NextResponse(
          JSON.stringify({ error: "CSRF validation failed" }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }
    } catch {
      return new NextResponse(
        JSON.stringify({ error: "Invalid origin" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // Admin route protection
  if (
    pathname.startsWith("/admin/dashboard") ||
    pathname.startsWith("/api/admin/predictions") ||
    pathname.startsWith("/api/outcomes")
  ) {
    const sessionToken = request.cookies.get("admin_session")?.value;

    if (!sessionToken) {
      if (pathname.startsWith("/api/")) {
        return new NextResponse(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401, headers: { "Content-Type": "application/json" } }
        );
      }
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  // Apply security headers
  const response = NextResponse.next({
    request: { headers: new Headers(request.headers) },
  });

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set("x-nonce", nonce);
  response.headers.set("x-client-ip", ip);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
