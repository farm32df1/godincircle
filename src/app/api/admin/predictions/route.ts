import { NextRequest, NextResponse } from "next/server";
import { validateAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { predictionSchema, outcomeSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const isAdmin = await validateAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = predictionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "잘못된 입력", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // 새 예측을 활성으로 설정할 경우, 기존 활성 예측을 비활성화
    if (result.data.is_active) {
      await supabase
        .from("predictions")
        .update({ is_active: false })
        .eq("is_active", true);
    }

    const { data, error } = await supabase
      .from("predictions")
      .insert(result.data)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "예측 생성 실패" },
        { status: 500 }
      );
    }

    return NextResponse.json({ prediction: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const isAdmin = await validateAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "ID가 필요합니다" }, { status: 400 });
    }

    const updateResult = predictionSchema.partial().safeParse(updates);
    if (!updateResult.success) {
      return NextResponse.json(
        { error: "잘못된 입력", details: updateResult.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("predictions")
      .update(updateResult.data)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "업데이트 실패" },
        { status: 500 }
      );
    }

    return NextResponse.json({ prediction: data });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const isAdmin = await validateAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID가 필요합니다" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("predictions").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: "삭제 실패" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
