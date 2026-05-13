"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MARKETS, SIGNAL_LABELS } from "@/constants/markets";
import { toast } from "sonner";
import type { MarketType, Signal } from "@/types/database";

export function PredictionForm({ onSuccess }: { onSuccess?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [marketType, setMarketType] = useState<MarketType>("kr_stock");
  const [signal, setSignal] = useState<Signal>("bullish");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      statement_date: formData.get("statement_date"),
      youtube_url: formData.get("youtube_url"),
      statement_summary: formData.get("statement_summary"),
      statement_summary_short: formData.get("statement_summary_short") || undefined,
      signal,
      market_type: marketType,
      asset_name: formData.get("asset_name"),
      asset_ticker: formData.get("asset_ticker"),
      is_active: formData.get("is_active") === "on",
    };

    try {
      const res = await fetch("/api/admin/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "예측 등록에 실패했습니다");
        return;
      }

      toast.success("예측이 등록되었습니다");
      (e.target as HTMLFormElement).reset();
      onSuccess?.();
    } catch {
      toast.error("서버 연결에 실패했습니다");
    } finally {
      setLoading(false);
    }
  }

  const assets = MARKETS[marketType]?.assets ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>새 예측 등록</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="statement_date">발언 날짜</Label>
              <Input
                id="statement_date"
                name="statement_date"
                type="date"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="youtube_url">YouTube URL</Label>
              <Input
                id="youtube_url"
                name="youtube_url"
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>시그널</Label>
              <Select
                value={signal}
                onValueChange={(v) => setSignal(v as Signal)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SIGNAL_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>시장</Label>
              <Select
                value={marketType}
                onValueChange={(v) => setMarketType(v as MarketType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARKETS).map(([key, market]) => (
                    <SelectItem key={key} value={key}>
                      {market.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="asset_name">자산명</Label>
              <Input
                id="asset_name"
                name="asset_name"
                placeholder="예: 비트코인, S&P 500"
                required
                list="asset-suggestions"
              />
              <datalist id="asset-suggestions">
                {assets.map((a) => (
                  <option key={a.ticker} value={a.name} />
                ))}
              </datalist>
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset_ticker">티커</Label>
              <Input
                id="asset_ticker"
                name="asset_ticker"
                placeholder="예: BTC, ^GSPC"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="statement_summary">발언 요약</Label>
            <Textarea
              id="statement_summary"
              name="statement_summary"
              placeholder="분석 대상 발언을 요약해주세요 (최소 10자)"
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="statement_summary_short">
              짧은 요약 (선택)
            </Label>
            <Input
              id="statement_summary_short"
              name="statement_summary_short"
              placeholder="카드에 표시될 짧은 요약 (최대 100자)"
              maxLength={100}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              defaultChecked
              className="h-4 w-4"
            />
            <Label htmlFor="is_active">
              활성 예측으로 설정 (현재 예측으로 표시)
            </Label>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "등록 중..." : "예측 등록"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
