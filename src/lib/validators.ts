import { z } from "zod";

export const predictionSchema = z.object({
  statement_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  youtube_url: z
    .string()
    .url()
    .refine(
      (url) => /youtube\.com|youtu\.be/.test(url),
      "YouTube URL이어야 합니다"
    ),
  statement_summary: z.string().min(10).max(2000),
  statement_summary_short: z.string().max(100).optional(),
  signal: z.enum(["bullish", "bearish"]),
  market_type: z.enum(["kr_stock", "us_stock", "crypto"]),
  asset_name: z.string().min(1).max(100),
  asset_ticker: z.string().min(1).max(20),
  is_active: z.boolean().optional().default(true),
});

export const outcomeSchema = z.object({
  prediction_id: z.string().uuid(),
  evaluation_period: z.enum(["1d", "3d", "1w", "2w", "1m"]),
  outcome_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  price_at_prediction: z.number().positive(),
  price_at_outcome: z.number().positive(),
  actual_direction: z.enum(["up", "down", "flat"]),
  is_contrary: z.boolean(),
  notes: z.string().max(500).optional(),
});

export const voteSchema = z.object({
  prediction_id: z.string().uuid(),
  vote_type: z.enum(["long", "short"]),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1).max(200),
});

export type PredictionInput = z.infer<typeof predictionSchema>;
export type OutcomeInput = z.infer<typeof outcomeSchema>;
export type VoteInput = z.infer<typeof voteSchema>;
