import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { voteSchema } from "@/lib/validators";
import { hashIP } from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = voteSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "잘못된 입력입니다" },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-client-ip") ?? "unknown";
    const ipHash = hashIP(ip);

    const supabase = createAdminClient();

    const { error } = await supabase.from("votes").upsert(
      {
        prediction_id: result.data.prediction_id,
        ip_hash: ipHash,
        vote_type: result.data.vote_type,
      },
      { onConflict: "prediction_id,ip_hash" }
    );

    if (error) {
      return NextResponse.json(
        { error: "투표에 실패했습니다" },
        { status: 500 }
      );
    }

    // 업데이트된 집계 반환
    const { data: counts } = await supabase
      .from("vote_counts")
      .select("*")
      .eq("prediction_id", result.data.prediction_id)
      .single();

    return NextResponse.json({
      counts: counts ?? { long_count: 0, short_count: 0, total_count: 0 },
      user_vote: result.data.vote_type,
    });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const predictionId = request.nextUrl.searchParams.get("prediction_id");
  if (!predictionId) {
    return NextResponse.json(
      { error: "prediction_id가 필요합니다" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  // 집계 조회 (ip_hash 노출 없음)
  const { data: counts } = await supabase
    .from("vote_counts")
    .select("*")
    .eq("prediction_id", predictionId)
    .single();

  // 현재 IP의 기존 투표 확인 (서버 사이드에서만 ip_hash 사용)
  const ip = request.headers.get("x-client-ip") ?? "unknown";
  const ipHash = hashIP(ip);
  const { data: existingVote } = await supabase
    .from("votes")
    .select("vote_type")
    .eq("prediction_id", predictionId)
    .eq("ip_hash", ipHash)
    .single();

  return NextResponse.json({
    counts: counts ?? {
      prediction_id: predictionId,
      long_count: 0,
      short_count: 0,
      total_count: 0,
    },
    user_vote: existingVote?.vote_type ?? null,
  });
}
