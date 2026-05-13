import { NextRequest, NextResponse } from "next/server";
import { getMarketPrice } from "@/lib/market-data";

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get("ticker");
  const range = request.nextUrl.searchParams.get("range") ?? "1m";

  if (!ticker) {
    return NextResponse.json(
      { error: "ticker 파라미터가 필요합니다" },
      { status: 400 }
    );
  }

  try {
    const data = await getMarketPrice(ticker, range);
    return NextResponse.json(
      { data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "시장 데이터 조회에 실패했습니다" },
      { status: 500 }
    );
  }
}
