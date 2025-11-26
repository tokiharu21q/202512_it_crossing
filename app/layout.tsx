import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// メインタイトル用フォント（memoir.otf）
const memoirFont = localFont({
  src: "../public/fonts/memoir.otf",
  variable: "--font-memoir",
  display: "swap",
});

// デフォルトフォント（g_squarebold_free_010.ttf）
const gSquareFont = localFont({
  src: "../public/fonts/g_squarebold_free_010.ttf",
  variable: "--font-g-square",
  display: "swap",
});

export const metadata: Metadata = {
  title: "忘年会景品大会ゲーム",
  description: "ポイントを獲得して景品をゲットしよう！",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${memoirFont.variable} ${gSquareFont.variable}`}>
        {children}
      </body>
    </html>
  );
}

