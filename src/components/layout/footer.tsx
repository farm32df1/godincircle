import Link from "next/link";
import { SITE, LEGAL_ITEMS } from "@/constants/site";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* 투자 면책 고지 배너 */}
        <div className="mb-6 rounded-lg border border-border bg-muted/50 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">면책 고지</p>
          <p className="mt-1">{SITE.disclaimer}</p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{SITE.name}</p>
            <p className="mt-1">{SITE.description}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-3">
              {LEGAL_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              문의: admin@{SITE.domain}
            </p>
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} {SITE.domain}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
