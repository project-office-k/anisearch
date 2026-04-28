import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "アニサーチ — SNSのアニメシーンから作品を特定",
  description:
    "X・TikTok・Instagramで見かけたアニメのスクリーンショットをアップロードするだけで作品名と視聴できる配信サービスを検索します。",
  keywords: ["アニメ", "シーン検索", "配信", "アニサーチ", "anime", "識別"],
  openGraph: {
    title: "アニサーチ",
    description: "SNSのアニメシーンから作品を特定して配信先を探そう",
    locale: "ja_JP",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
