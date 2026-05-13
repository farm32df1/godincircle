import type { Metadata } from "next";
import { Noto_Sans_KR, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { SITE } from "@/constants/site";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "God In Circle | 공개 시장 예측 검증 대시보드",
  description:
    "공개된 시장 예측 발언을 사후적으로 통계 분석하여 검증하는 데이터 서비스입니다. 투자 자문이 아닙니다.",
  keywords: [
    "시장예측",
    "예측검증",
    "주식",
    "통계",
    "데이터분석",
  ],
  openGraph: {
    title: `${SITE.name} | 시장 예측 검증`,
    description:
      "공개 시장 예측 발언의 사후 검증 데이터 서비스",
    url: SITE.url,
    siteName: SITE.name,
    locale: "ko_KR",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${notoSansKR.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
