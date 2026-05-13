import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <h1 className="mb-2 text-6xl font-bold text-primary">404</h1>
      <p className="mb-6 text-lg text-muted-foreground">
        페이지를 찾을 수 없습니다
      </p>
      <Button asChild>
        <Link href="/">대시보드로 돌아가기</Link>
      </Button>
    </div>
  );
}
