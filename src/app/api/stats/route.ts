import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // 전체 통계
  const { data: accuracyStats } = await supabase
    .from("accuracy_stats")
    .select("*");

  // 전체 예측 수
  const { count: totalPredictions } = await supabase
    .from("predictions")
    .select("*", { count: "exact", head: true });

  // 결과 확인된 예측 수
  const { count: resolvedPredictions } = await supabase
    .from("predictions")
    .select("*", { count: "exact", head: true })
    .eq("outcome_resolved", true);

  // 전체 불일치 건수
  const { count: totalContrary } = await supabase
    .from("market_outcomes")
    .select("*", { count: "exact", head: true })
    .eq("is_contrary", true);

  const { count: totalOutcomes } = await supabase
    .from("market_outcomes")
    .select("*", { count: "exact", head: true });

  const overallContraryRate =
    totalOutcomes && totalOutcomes > 0
      ? Math.round(((totalContrary ?? 0) / totalOutcomes) * 1000) / 10
      : 0;

  // 최신 활성 예측
  const { data: activePrediction } = await supabase
    .from("predictions")
    .select("*, market_outcomes(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  return NextResponse.json(
    {
      overall_contrary_rate: overallContraryRate,
      total_predictions: totalPredictions ?? 0,
      resolved_predictions: resolvedPredictions ?? 0,
      total_contrary: totalContrary ?? 0,
      total_outcomes: totalOutcomes ?? 0,
      accuracy_by_market: accuracyStats ?? [],
      active_prediction: activePrediction ?? null,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
