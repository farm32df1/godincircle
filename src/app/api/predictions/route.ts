import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const marketType = searchParams.get("market_type");
  const activeOnly = searchParams.get("active_only") === "true";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 50);
  const offset = (page - 1) * limit;

  const supabase = await createClient();

  let query = supabase
    .from("predictions")
    .select("*, market_outcomes(*)", { count: "exact" })
    .order("statement_date", { ascending: false })
    .range(offset, offset + limit - 1);

  if (marketType) {
    query = query.eq("market_type", marketType);
  }

  if (activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json(
      { error: "데이터 조회 실패" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      predictions: data ?? [],
      total: count ?? 0,
      page,
      limit,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
