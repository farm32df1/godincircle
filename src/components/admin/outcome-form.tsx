"use client";

import { useState, useEffect, useCallback } from "react";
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
import { PERIOD_LABELS } from "@/constants/markets";
import { toast } from "sonner";
import type { Prediction, Direction } from "@/types/database";

export function OutcomeForm() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [priceAtPrediction, setPriceAtPrediction] = useState("");
  const [priceAtOutcome, setPriceAtOutcome] = useState("");

  const fetchPredictions = useCallback(async () => {
    const res = await fetch("/api/predictions?limit=50");
    if (res.ok) {
      const data = await res.json();
      setPredictions(data.predictions);
    }
  }, []);

  useEffect(() => {
    fetchPredictions();
  }, [fetchPredictions]);

  const pricePred = parseFloat(priceAtPrediction);
  const priceOut = parseFloat(priceAtOutcome);
  const changePercent =
    pricePred > 0 && priceOut > 0
      ? ((priceOut - pricePred) / pricePred) * 100
      : 0;

  const autoDirection: Direction =
    changePercent > 0.5 ? "up" : changePercent < -0.5 ? "down" : "flat";

  const selectedPrediction = predictions.find((p) => p.id === selectedId);
  const autoContrary =
    selectedPrediction &&
    ((selectedPrediction.signal === "bullish" && autoDirection === "down") ||
      (selectedPrediction.signal === "bearish" && autoDirection === "up"));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      prediction_id: selectedId,
      evaluation_period: formData.get("evaluation_period"),
      outcome_date: formData.get("outcome_date"),
      price_at_prediction: pricePred,
      price_at_outcome: priceOut,
      actual_direction: formData.get("actual_direction") ?? autoDirection,
      is_contrary: autoContrary ?? false,
      notes: formData.get("notes") || undefined,
    };

    try {
      const res = await fetch("/api/outcomes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "결과 기록에 실패했습니다");
        return;
      }

      toast.success("결과가 기록되었습니다");
      (e.target as HTMLFormElement).reset();
      setSelectedId("");
      setPriceAtPrediction("");
      setPriceAtOutcome("");
    } catch {
      toast.error("서버 연결에 실패했습니다");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>결과 기록</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>예측 선택</Label>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger>
                <SelectValue placeholder="예측을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {predictions.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    [{p.statement_date}] {p.asset_name} -{" "}
                    {p.signal === "bullish" ? "강세" : "약세"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedPrediction && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">
                {selectedPrediction.asset_name} ({selectedPrediction.asset_ticker})
              </p>
              <p className="mt-1 text-muted-foreground">
                {selectedPrediction.statement_summary}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="evaluation_period">평가 기간</Label>
              <Select name="evaluation_period" required>
                <SelectTrigger>
                  <SelectValue placeholder="기간 선택" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PERIOD_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="outcome_date">결과 날짜</Label>
              <Input
                id="outcome_date"
                name="outcome_date"
                type="date"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price_at_prediction">예측 시 가격</Label>
              <Input
                id="price_at_prediction"
                type="number"
                step="any"
                value={priceAtPrediction}
                onChange={(e) => setPriceAtPrediction(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_at_outcome">결과 시 가격</Label>
              <Input
                id="price_at_outcome"
                type="number"
                step="any"
                value={priceAtOutcome}
                onChange={(e) => setPriceAtOutcome(e.target.value)}
                required
              />
            </div>
          </div>

          {pricePred > 0 && priceOut > 0 && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p>
                가격 변동:{" "}
                <span
                  className={
                    changePercent > 0
                      ? "text-bullish"
                      : changePercent < 0
                        ? "text-bearish"
                        : ""
                  }
                >
                  {changePercent > 0 ? "+" : ""}
                  {changePercent.toFixed(2)}%
                </span>
              </p>
              <p>방향: {autoDirection === "up" ? "상승" : autoDirection === "down" ? "하락" : "보합"}</p>
              {selectedPrediction && (
                <p className="mt-1 font-medium">
                  예측-시장 비교:{" "}
                  <span className={autoContrary ? "text-gold" : "text-destructive"}>
                    {autoContrary ? "불일치" : "일치"}
                  </span>
                </p>
              )}
            </div>
          )}

          <input type="hidden" name="actual_direction" value={autoDirection} />

          <div className="space-y-2">
            <Label htmlFor="notes">메모 (선택)</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="추가 메모"
              rows={2}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !selectedId}
          >
            {loading ? "기록 중..." : "결과 기록"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
