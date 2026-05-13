import { redirect } from "next/navigation";
import { validateAdminSession } from "@/lib/admin-auth";
import { AdminDashboardClient } from "./client";
import { SITE } from "@/constants/site";

export const metadata = {
  title: `관리자 대시보드 | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const isValid = await validateAdminSession();
  if (!isValid) {
    redirect("/admin");
  }

  return <AdminDashboardClient />;
}
