import { createClient } from "@/lib/supabase/server";
import { VoteCard } from "@/components/vote/vote-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SIGNAL_LABELS, MARKET_LABELS } from "@/constants/markets";
import { SITE } from "@/constants/site";

export const metadata = {
  title: `의견조사 | ${SITE.name}`,
  description: "최신 시장 예측 발언에 대한 의견을 남겨보세요",
};

export default async function VotePage() {
  let activePrediction = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("predictions")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    activePrediction = data;
  } catch (error) {
    console.error("투표 페이지 데이터 로드 실패:", error);
  }

  if (!activePrediction) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="mb-4 text-2xl font-bold">의견조사</h1>
        <p className="text-muted-foreground">
          현재 분석 대상 발언이 없습니다. 새로운 발언이 등록되면 참여할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-8 text-center text-2xl font-bold">
        시장 전망 의견조사
      </h1>

      {/* 현재 예측 표시 */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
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

          <h2 className="mb-2 text-xl font-bold">
            {activePrediction.asset_name} ({activePrediction.asset_ticker})
          </h2>

          <p className="mb-4 text-muted-foreground">
            {activePrediction.statement_summary}
          </p>

          {activePrediction.youtube_video_id && (
            <div className="aspect-video overflow-hidden rounded-lg">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${activePrediction.youtube_video_id}`}
                title="YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 투표 카드 */}
      <VoteCard predictionId={activePrediction.id} />

      <p className="mt-4 text-center text-xs text-muted-foreground">
        본 의견조사는 단순 여론 확인용이며 투자 권유가 아닙니다.
        <br />
        IP 기반 중복 방지가 적용되며, 의견 변경이 가능합니다.
      </p>
    </div>
  );
}
