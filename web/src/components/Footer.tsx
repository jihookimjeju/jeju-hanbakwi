// 모든 화면 맨 아래: 개인정보 처리방침 링크 (docs/privacy-policy.md 와 같은 내용)
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="border-t border-line py-6 text-center text-xs text-muted">
      <p>
        {BRAND.name} · 학습용 샘플 ·{" "}
        <Link href="/privacy" className="font-semibold text-secondary underline">
          개인정보 처리방침
        </Link>
      </p>
    </footer>
  );
}
