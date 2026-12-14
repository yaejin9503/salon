import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/src/components/BottomNav";

export const metadata: Metadata = {
  title: "블레이드",
  description: "블레이드 손님·예약·매출 관리",
};

export const viewport: Viewport = {
  themeColor: "#e11d48",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">
        <div className="mx-auto max-w-3xl min-h-screen pb-24">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
