import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/constants/site";
import { MARKET_LABELS, SIGNAL_LABELS } from "@/constants/markets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { AccuracyStat, Prediction, PredictionWithOutcomes } from "@/types/database";

export default async function HomePage() {
  let accuracyStats: AccuracyStat[] | null = null;
  let totalPredictions: number | null = 0;
  let totalContrary: number | null = 0;
  let totalOutcomes: number | null = 0;
  let activePrediction: Prediction | null = null;
  let recentPredictions: PredictionWithOutcomes[] | null = null;

  try {
    const supabase = await createClient();

    const [statsRes, predictionsRes, contraryRes, outcomesRes, activeRes, recentRes] =
      await Promise.all([
        supabase.from("accuracy_stats").select("*"),
        supabase.from("predictions").select("*", { count: "exact", head: true }),
        supabase.from("market_outcomes").select("*", { count: "exact", head: true }).eq("is_contrary", true),
        supabase.from("market_outcomes").select("*", { count: "exact", head: true }),
        supabase.from("predictions").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(1).single(),
        supabase.from("predictions").select("*, market_outcomes(*)").order("statement_date", { ascending: false }).limit(5),
      ]);

    accuracyStats = statsRes.data as AccuracyStat[] | null;
    totalPredictions = predictionsRes.count;
    totalContrary = contraryRes.count;
    totalOutcomes = outcomesRes.count;
    activePrediction = activeRes.data as Prediction | null;
    recentPredictions = recentRes.data as PredictionWithOutcomes[] | null;
  } catch (error) {
    console.error("홈페이지 데이터 로드 실패:", error);
  }

  const overallRate =
    totalOutcomes && totalOutcomes > 0
      ? Math.round(((totalContrary ?? 0) / totalOutcomes) * 1000) / 10
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero */}
      <section className="mb-12 text-center">
        <h1 className="mb-2 text-4xl font-bold tracking-tight sm:text-5xl">
          {SITE.name}
        </h1>
        <p className="text-lg text-muted-foreground">{SITE.tagline}</p>
        <p className="mx-auto mt-3 max-w-xl text-xs text-muted-foreground">
          {SITE.disclaimer}
        </p>
      </section>

      {/* 예측-실제 불일치율 메인 카드 */}
      <section className="mb-8">
        <Card className="border-gold/30 bg-gradient-to-br from-card to-card/80">
          <CardContent className="flex flex-col items-center py-10">
            <p className="mb-2 text-sm font-medium text-muted-foreground">
              예측-실제 불일치율
            </p>
            <p className="text-6xl font-bold text-gold sm:text-7xl">
              {totalOutcomes && totalOutcomes > 0
                ? `${overallRate}%`
                : "- %"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {totalOutcomes ?? 0}건 중 {totalContrary ?? 0}건 실제 시장과 불일치
            </p>
          </CardContent>
        </Card>
      </section>

      {/* 시장별 불일치율 */}
      {accuracyStats && accuracyStats.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold">시장별 불일치율</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.entries(MARKET_LABELS).map(([key, label]) => {
              const stats = accuracyStats.filter(
                (s) => s.market_type === key
              );
              const totalC = stats.reduce(
                (sum, s) => sum + (s.contrary_count ?? 0),
                0
              );
              const totalP = stats.reduce(
                (sum, s) => sum + (s.total_predictions ?? 0),
                0
              );
              const rate =
                totalP > 0
                  ? Math.round((totalC / totalP) * 1000) / 10
                  : 0;

              return (
                <Card key={key}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {totalP > 0 ? `${rate}%` : "- %"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {totalP}건 중 {totalC}건 불일치
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* 최신 발언 */}
      {activePrediction && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold">최신 분석 대상 발언</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge
                      variant={
                        activePrediction.signal === "bullish"
                          ? "default"
                          : "destructive"
                      }
                    >
                      {SIGNAL_LABELS[activePrediction.signal]}
                    </Badge>
                    <Badge variant="outline">
                      {MARKET_LABELS[activePrediction.market_type]}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {activePrediction.statement_date}
                    </span>
                  </div>
                  <p className="mb-1 text-lg font-semibold">
                    {activePrediction.asset_name} (
                    {activePrediction.asset_ticker})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activePrediction.statement_summary}
                  </p>
                </div>
                <Link
                  href="/vote"
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  의견 참여
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* 통계 요약 */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold">통계 요약</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                총 추적 발언
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalPredictions ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                검증 완료
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalOutcomes ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                실제 시장과 불일치
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gold">
                {totalContrary ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 최근 발언 목록 */}
      {recentPredictions && recentPredictions.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">최근 검증 기록</h2>
            <Link
              href="/history"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              전체 보기 &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {recentPredictions.map((p) => {
              const outcomes = p.market_outcomes ?? [];
              const hasContrary = outcomes.some(
                (o: { is_contrary: boolean }) => o.is_contrary
              );

              return (
                <Card key={p.id}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          p.signal === "bullish" ? "default" : "destructive"
                        }
                        className="text-xs"
                      >
                        {p.signal === "bullish" ? "강세" : "약세"}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium">
                          {p.asset_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.statement_date}
                        </p>
                      </div>
                    </div>
                    <div>
                      {outcomes.length > 0 ? (
                        <Badge
                          variant={hasContrary ? "default" : "destructive"}
                          className="text-xs"
                        >
                          {hasContrary ? "불일치" : "일치"}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          검증 대기
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* 데이터가 없을 때 */}
      {(!totalPredictions || totalPredictions === 0) && (
        <section className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            아직 등록된 예측 데이터가 없습니다
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            관리자가 분석 대상 발언을 등록하면 데이터가 표시됩니다
          </p>
        </section>
      )}
    </div>
  );
}
