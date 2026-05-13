import { createClient } from "@/lib/supabase/server";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MARKET_LABELS } from "@/constants/markets";
import { SITE } from "@/constants/site";
import type { MarketOutcome } from "@/types/database";

export const metadata = {
  title: `히스토리 | ${SITE.name}`,
  description: "공개 시장 예측 발언의 전체 기록과 사후 검증 결과를 확인하세요",
};

export default async function HistoryPage() {
  let predictions = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("predictions")
      .select("*, market_outcomes(*)")
      .order("statement_date", { ascending: false });
    predictions = data;
  } catch (error) {
    console.error("히스토리 페이지 데이터 로드 실패:", error);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">검증 히스토리</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        공개 시장 예측 발언의 전체 기록과 사후 검증 결과를 확인하세요
      </p>

      {predictions && predictions.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>날짜</TableHead>
                <TableHead>자산</TableHead>
                <TableHead>시장</TableHead>
                <TableHead>시그널</TableHead>
                <TableHead className="text-center">1일</TableHead>
                <TableHead className="text-center">1주</TableHead>
                <TableHead className="text-center">1개월</TableHead>
                <TableHead>발언 요약</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {predictions.map((p) => {
                const outcomes: MarketOutcome[] = p.market_outcomes ?? [];
                const getOutcome = (period: string) =>
                  outcomes.find((o) => o.evaluation_period === period);

                return (
                  <TableRow key={p.id}>
                    <TableCell className="whitespace-nowrap text-sm">
                      {p.statement_date}
                    </TableCell>
                    <TableCell className="font-medium">
                      {p.asset_name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {MARKET_LABELS[p.market_type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          p.signal === "bullish" ? "default" : "destructive"
                        }
                        className="text-xs"
                      >
                        {p.signal === "bullish" ? "강세" : "약세"}
                      </Badge>
                    </TableCell>
                    {(["1d", "1w", "1m"] as const).map((period) => {
                      const outcome = getOutcome(period);
                      return (
                        <TableCell key={period} className="text-center">
                          {outcome ? (
                            <span
                              className={`text-sm font-medium ${
                                outcome.is_contrary
                                  ? "text-gold"
                                  : "text-destructive"
                              }`}
                            >
                              {outcome.is_contrary ? "O" : "X"}
                              <span className="ml-1 text-xs text-muted-foreground">
                                {outcome.price_change_percent > 0 ? "+" : ""}
                                {Number(outcome.price_change_percent).toFixed(1)}%
                              </span>
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              -
                            </span>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                      {p.statement_summary_short ?? p.statement_summary}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            아직 등록된 예측 데이터가 없습니다
          </p>
        </div>
      )}
    </div>
  );
}
