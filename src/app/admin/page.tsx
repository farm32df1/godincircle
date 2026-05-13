import { LoginForm } from "@/components/admin/login-form";
import { SITE } from "@/constants/site";

export const metadata = {
  title: `관리자 | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <LoginForm />
    </div>
  );
}
