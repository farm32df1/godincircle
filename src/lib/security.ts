import { createHmac } from "crypto";

export function hashIP(ip: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET 환경변수가 설정되지 않았습니다");
  }
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export function sanitizeInput(input: string, maxLength: number = 1000): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[<>&'"]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function isValidYoutubeUrl(url: string): boolean {
  const pattern =
    /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]{11}/;
  return pattern.test(url);
}

export function getYoutubeVideoId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}
