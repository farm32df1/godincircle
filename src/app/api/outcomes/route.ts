import { NextRequest, NextResponse } from "next/server";
import { validateAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { outcomeSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const isAdmin = await validateAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = outcomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "잘못된 입력", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("market_outcomes")
      .upsert(result.data, {
        onConflict: "prediction_id,evaluation_period",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "결과 기록 실패" },
        { status: 500 }
      );
    }

    // 결과가 기록되면 prediction의 outcome_resolved를 true로 설정
    await supabase
      .from("predictions")
      .update({ outcome_resolved: true })
      .eq("id", result.data.prediction_id);

    return NextResponse.json({ outcome: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
