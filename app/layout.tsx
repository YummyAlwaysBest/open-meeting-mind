import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Meeting Mind",
  description: "开源会议录音、转写和AI总结工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
