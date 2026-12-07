import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ChatBot } from "@/components/ChatBot";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

export const viewport: Viewport = { themeColor: "#2F9E5B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 글꼴. 불러오지 못하면 globals.css 의 시스템 글꼴로 대체됩니다. */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      {/* overflow-x-clip: 첫 화면의 '화면 폭 전체 띠'(w-screen)가 세로 스크롤바 폭만큼 옆으로 넘치지 않게 */}
      <body className="min-h-screen overflow-x-clip antialiased">
        <AuthProvider>
          <Header />
          <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6">{children}</main>
          <Footer />
          <ChatBot />
        </AuthProvider>
      </body>
    </html>
  );
}
