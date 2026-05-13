export type Signal = "bullish" | "bearish";
export type MarketType = "kr_stock" | "us_stock" | "crypto";
export type Direction = "up" | "down" | "flat";
export type VoteType = "long" | "short";
export type EvaluationPeriod = "1d" | "3d" | "1w" | "2w" | "1m";

export interface Prediction {
  id: string;
  created_at: string;
  updated_at: string;
  statement_date: string;
  youtube_url: string;
  youtube_video_id: string | null;
  statement_summary: string;
  statement_summary_short: string | null;
  signal: Signal;
  market_type: MarketType;
  asset_name: string;
  asset_ticker: string;
  is_active: boolean;
  outcome_resolved: boolean;
}

export interface MarketOutcome {
  id: string;
  created_at: string;
  prediction_id: string;
  evaluation_period: EvaluationPeriod;
  outcome_date: string;
  price_at_prediction: number;
  price_at_outcome: number;
  price_change_percent: number;
  actual_direction: Direction;
  is_contrary: boolean;
  notes: string | null;
}

export interface Vote {
  id: string;
  created_at: string;
  prediction_id: string;
  ip_hash: string;
  vote_type: VoteType;
}

export interface VoteCount {
  prediction_id: string;
  long_count: number;
  short_count: number;
  total_count: number;
}

export interface AccuracyStat {
  market_type: MarketType;
  evaluation_period: EvaluationPeriod;
  total_predictions: number;
  contrary_count: number;
  contrary_rate: number;
}

export interface PredictionWithOutcomes extends Prediction {
  market_outcomes: MarketOutcome[];
  vote_counts: VoteCount | null;
}
