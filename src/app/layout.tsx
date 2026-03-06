import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "릴스 인격 테스트 | 당신의 릴스가 말해주는 진짜 성격",
  description: "인스타그램 릴스 스크린샷으로 알아보는 당신의 숨겨진 인격 유형",
  openGraph: {
    title: "릴스 인격 테스트",
    description: "인스타그램 릴스 스크린샷으로 알아보는 당신의 숨겨진 인격 유형",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geist.variable} antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  );
}
