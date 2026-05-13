"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PredictionForm } from "@/components/admin/prediction-form";
import { OutcomeForm } from "@/components/admin/outcome-form";

export function AdminDashboardClient() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold">관리자 대시보드</h1>
          <Button variant="outline" onClick={handleLogout}>
            로그아웃
          </Button>
        </div>

        <Tabs defaultValue="prediction">
          <TabsList className="mb-4">
            <TabsTrigger value="prediction">예측 등록</TabsTrigger>
            <TabsTrigger value="outcome">결과 기록</TabsTrigger>
          </TabsList>
          <TabsContent value="prediction">
            <PredictionForm />
          </TabsContent>
          <TabsContent value="outcome">
            <OutcomeForm />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
