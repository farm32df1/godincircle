"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { VoteType } from "@/types/database";

interface VoteCardProps {
  predictionId: string;
}

interface VoteData {
  counts: {
    long_count: number;
    short_count: number;
    total_count: number;
  };
  user_vote: VoteType | null;
}

export function VoteCard({ predictionId }: VoteCardProps) {
  const [data, setData] = useState<VoteData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchVotes = useCallback(async () => {
    const res = await fetch(`/api/votes?prediction_id=${predictionId}`);
    if (res.ok) {
      setData(await res.json());
    }
  }, [predictionId]);

  useEffect(() => {
    fetchVotes();
    const interval = setInterval(fetchVotes, 30000);
    return () => clearInterval(interval);
  }, [fetchVotes]);

  async function handleVote(voteType: VoteType) {
    setLoading(true);

    // 낙관적 업데이트
    if (data) {
      const prevVote = data.user_vote;
      const newCounts = { ...data.counts };

      if (prevVote) {
        if (prevVote === "long") newCounts.long_count--;
        else newCounts.short_count--;
      } else {
        newCounts.total_count++;
      }

      if (voteType === "long") newCounts.long_count++;
      else newCounts.short_count++;

      setData({ counts: newCounts, user_vote: voteType });
    }

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prediction_id: predictionId,
          vote_type: voteType,
        }),
      });

      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      fetchVotes(); // 실패 시 서버 데이터로 복원
    } finally {
      setLoading(false);
    }
  }

  const longCount = data?.counts.long_count ?? 0;
  const shortCount = data?.counts.short_count ?? 0;
  const total = longCount + shortCount;
  const longPercent = total > 0 ? Math.round((longCount / total) * 100) : 50;
  const shortPercent = total > 0 ? 100 - longPercent : 50;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center text-lg">
          이 예측에 대한 당신의 의견은?
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 투표 버튼 */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            size="lg"
            variant={data?.user_vote === "long" ? "default" : "outline"}
            className={`h-20 text-lg ${
              data?.user_vote === "long"
                ? "bg-bullish text-white hover:bg-bullish/90"
                : "border-bullish text-bullish hover:bg-bullish/10"
            }`}
            onClick={() => handleVote("long")}
            disabled={loading}
          >
            <div className="text-center">
              <div className="text-xl font-bold">LONG</div>
              <div className="text-xs opacity-80">예측과 같은 방향</div>
            </div>
          </Button>
          <Button
            size="lg"
            variant={data?.user_vote === "short" ? "default" : "outline"}
            className={`h-20 text-lg ${
              data?.user_vote === "short"
                ? "bg-bearish text-white hover:bg-bearish/90"
                : "border-bearish text-bearish hover:bg-bearish/10"
            }`}
            onClick={() => handleVote("short")}
            disabled={loading}
          >
            <div className="text-center">
              <div className="text-xl font-bold">SHORT</div>
              <div className="text-xs opacity-80">예측과 반대 방향</div>
            </div>
          </Button>
        </div>

        {/* 결과 바 */}
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-bullish">
              LONG {longPercent}% ({longCount}표)
            </span>
            <span className="text-bearish">
              SHORT {shortPercent}% ({shortCount}표)
            </span>
          </div>
          <div className="flex h-4 overflow-hidden rounded-full bg-muted">
            <div
              className="bg-bullish transition-all duration-500"
              style={{ width: `${longPercent}%` }}
            />
            <div
              className="bg-bearish transition-all duration-500"
              style={{ width: `${shortPercent}%` }}
            />
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            총 {total}명 참여 | 30초마다 자동 갱신
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
