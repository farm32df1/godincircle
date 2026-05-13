import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function validateAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  if (!token) return false;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("admin_sessions")
    .select("id, expires_at")
    .eq("session_token", token)
    .eq("is_valid", true)
    .single();

  if (!data) return false;

  if (new Date(data.expires_at) < new Date()) {
    await supabase
      .from("admin_sessions")
      .update({ is_valid: false })
      .eq("id", data.id);
    return false;
  }

  return true;
}
