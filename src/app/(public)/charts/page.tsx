import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PredictionChart } from "@/components/charts/prediction-chart";
import { AccuracyTimeline } from "@/components/charts/accuracy-timeline";
import { SITE } from "@/constants/site";
import type { MarketOutcome } from "@/types/database";

export const metadata = {
  title: `차트 | ${SITE.name}`,
  description: "예측 발언과 실제 시장 움직임의 비교 차트를 확인하세요",
};

export default async function ChartsPage() {
  let predictions = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("predictions")
      .select("*, market_outcomes(*)")
      .eq("outcome_resolved", true)
      .order("statement_date", { ascending: true });
    predictions = data;
  } catch (error) {
    console.error("차트 페이지 데이터 로드 실패:", error);
  }

  // 차트 데이터 가공
  const chartData: Array<{
    date: string;
    asset: string;
    priceChange: number;
    isContrary: boolean;
    cumulativeAccuracy: number;
  }> = [];

  let contraryCount = 0;

  (predictions ?? []).forEach((p, idx) => {
    const outcomes: MarketOutcome[] = p.market_outcomes ?? [];
    // 가장 대표적인 기간 (1주일 우선, 없으면 다른 기간)
    const outcome =
      outcomes.find((o) => o.evaluation_period === "1w") ??
      outcomes[0];

    if (!outcome) return;

    if (outcome.is_contrary) contraryCount++;
    const totalSoFar = chartData.length + 1;

    chartData.push({
      date: p.statement_date,
      asset: p.asset_name,
      priceChange: Number(outcome.price_change_percent),
      isContrary: outcome.is_contrary,
      cumulativeAccuracy:
        Math.round((contraryCount / totalSoFar) * 1000) / 10,
    });
  });

  // 적중률 타임라인 (롤링)
  const timelineData = chartData.map((d, idx) => ({
    index: idx + 1,
    date: d.date,
    accuracy: d.cumulativeAccuracy,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">차트 분석</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        예측 발언 대비 실제 시장 움직임을 차트로 비교합니다
      </p>

      {chartData.length > 0 ? (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>예측 vs 실제 시장</CardTitle>
              <p className="text-sm text-muted-foreground">
                금색 바 = 예측과 실제 시장 불일치, 적색 바 = 예측과 실제 시장 일치
              </p>
            </CardHeader>
            <CardContent>
              <PredictionChart data={chartData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>불일치율 추이</CardTitle>
              <p className="text-sm text-muted-foreground">
                누적 예측-시장 불일치율 변화 (50% = 무작위 수준)
              </p>
            </CardHeader>
            <CardContent>
              <AccuracyTimeline data={timelineData} />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            아직 결과가 확인된 예측 데이터가 없습니다
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            예측의 결과가 기록되면 차트가 표시됩니다
          </p>
        </div>
      )}
    </div>
  );
}
