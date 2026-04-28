"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageUpload from "@/components/ImageUpload";
import UrlInput from "@/components/UrlInput";
import AnimeResult from "@/components/AnimeResult";
import LoadingSpinner from "@/components/LoadingSpinner";
import { AniListMedia } from "@/lib/anilist";
import { StreamingService } from "@/lib/streaming";

type Tab = "upload" | "url";

interface IdentifyResult {
  similarity: number;
  episode: number | string | null;
  from: number;
  to: number;
  previewImage: string;
  anilist: AniListMedia;
  streamingServices: StreamingService[];
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("upload");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [urlImageSrc, setUrlImageSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File, preview: string) => {
    setImageFile(file);
    setImagePreview(preview);
    setUrlImageSrc(null);
    setResult(null);
    setError(null);
  }, []);

  const handleUrlImageFetched = useCallback(async (imageUrl: string) => {
    setUrlImageSrc(imageUrl);
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);

    // URLから画像をフェッチしてFileに変換
    try {
      const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(imageUrl)}`);
      if (!res.ok) throw new Error("画像の変換に失敗しました");
      const blob = await res.blob();
      const file = new File([blob], "sns-image.jpg", { type: blob.type || "image/jpeg" });
      setImageFile(file);
    } catch {
      setError("URL画像の読み込みに失敗しました。スクリーンショットを直接アップロードしてください。");
    }
  }, []);

  const handleIdentify = async () => {
    if (!imageFile) return;
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await fetch("/api/identify", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "識別に失敗しました");
        return;
      }

      setResult(data.result);

      // 結果セクションまでスクロール
      setTimeout(() => {
        document.getElementById("result")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch {
      setError("ネットワークエラーが発生しました。インターネット接続を確認してください。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setUrlImageSrc(null);
    setResult(null);
    setError(null);
  };

  const currentPreview = imagePreview || urlImageSrc;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-slate-950 pt-16 pb-12">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.15),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(236,72,153,0.08),transparent_50%)]" />
          <div className="relative max-w-5xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              AIによる無料アニメシーン識別
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 leading-tight">
              このアニメ、なんだっけ？
            </h1>
            <p className="text-slate-400 text-lg max-w-xl mx-auto mb-8">
              X・TikTok・Instagramで見かけたアニメのスクリーンショットをアップロードするだけで
              <strong className="text-slate-200">作品名</strong>と
              <strong className="text-slate-200">視聴できる配信サービス</strong>がわかります
            </p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 pb-12 space-y-8">

          {/* 広告プレースホルダー（Google AdSense設定後に有効化） */}
          {/* <div className="w-full h-24 rounded-xl bg-slate-900 border border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-sm">広告</div> */}

          {/* 入力セクション */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
            {/* タブ */}
            <div className="flex gap-2 p-1 bg-slate-800 rounded-xl">
              <TabButton active={tab === "upload"} onClick={() => setTab("upload")}>
                スクショをアップロード
              </TabButton>
              <TabButton active={tab === "url"} onClick={() => setTab("url")}>
                SNSのURLから取得
              </TabButton>
            </div>

            {tab === "upload" ? (
              <ImageUpload onImageSelect={handleImageSelect} disabled={isLoading} />
            ) : (
              <UrlInput onImageFetched={handleUrlImageFetched} disabled={isLoading} />
            )}

            {/* プレビュー */}
            {currentPreview && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">選択した画像</p>
                  <button
                    onClick={handleReset}
                    className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    リセット
                  </button>
                </div>
                <div className="relative w-full max-h-80 rounded-xl overflow-hidden border border-slate-700 bg-black flex items-center justify-center">
                  <img
                    src={currentPreview}
                    alt="アップロードした画像"
                    className="max-h-80 w-auto object-contain"
                  />
                </div>
                <button
                  onClick={handleIdentify}
                  disabled={isLoading || !imageFile}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500
                    disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-lg transition-all
                    shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-[0.99]"
                >
                  {isLoading ? "識別中..." : "このアニメを検索する"}
                </button>
                {!imageFile && urlImageSrc && (
                  <p className="text-xs text-center text-slate-500">
                    画像の読み込み中... しばらくお待ちください
                  </p>
                )}
              </div>
            )}

            {/* プライバシー注記 */}
            <div className="flex items-start gap-2 text-xs text-slate-500 pt-2 border-t border-slate-800">
              <svg className="w-4 h-4 mt-0.5 shrink-0 text-green-500/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>
                アップロードされた画像はシーン識別のためだけに使用され、当サービスのサーバーには保存されません。処理後すみやかに廃棄されます。
              </span>
            </div>
          </div>

          {/* ローディング */}
          {isLoading && (
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
              <LoadingSpinner />
            </div>
          )}

          {/* エラー */}
          {error && !isLoading && (
            <div className="bg-slate-900 rounded-2xl border border-red-500/30 p-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="text-red-400 font-semibold">識別できませんでした</p>
                  <p className="text-slate-400 text-sm mt-1">{error}</p>
                  <button
                    onClick={handleReset}
                    className="mt-3 text-sm text-violet-400 hover:text-violet-300 underline"
                  >
                    別の画像で試す
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 結果 */}
          {result && !isLoading && (
            <div id="result" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h2 className="text-white font-bold text-xl">識別結果</h2>
                <button
                  onClick={handleReset}
                  className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  別の画像で検索
                </button>
              </div>
              <AnimeResult {...result} />
            </div>
          )}

          {/* 使い方セクション */}
          <section id="how" className="space-y-6 pt-4">
            <h2 className="text-xl font-bold text-white">使い方</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  step: "1",
                  title: "スクリーンショットを用意",
                  desc: "X・TikTok・Instagramなどで見かけたアニメのシーンをスクリーンショット",
                  icon: "📱",
                },
                {
                  step: "2",
                  title: "アップロードまたはURL入力",
                  desc: "画像をドラッグ＆ドロップするか、SNSの投稿URLを貼り付け",
                  icon: "⬆️",
                },
                {
                  step: "3",
                  title: "作品名と配信先を確認",
                  desc: "AIが一瞬でアニメを特定。配信サービスのリンクをクリックしてすぐ視聴",
                  icon: "🎌",
                },
              ].map(({ step, title, desc, icon }) => (
                <div key={step} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 font-bold text-sm">
                      {step}
                    </div>
                    <span className="text-2xl">{icon}</span>
                  </div>
                  <p className="text-white font-semibold text-sm">{title}</p>
                  <p className="text-slate-400 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="space-y-4 pt-4">
            <h2 className="text-xl font-bold text-white">よくある質問</h2>
            <div className="space-y-3">
              {[
                {
                  q: "どんな画像が識別しやすいですか？",
                  a: "アニメのキャラクターや背景が鮮明に映ったシーンが最も識別しやすいです。文字やロゴで覆われた画像や、非常にぼやけた画像は精度が下がります。",
                },
                {
                  q: "アップロードした画像はどうなりますか？",
                  a: "当サービスのサーバーには一切保存されません。識別処理のためにAI（trace.moe）に送信した後、すぐに廃棄されます。",
                },
                {
                  q: "識別できないアニメはありますか？",
                  a: "非常に古い作品や、データベースに登録されていない同人作品などは識別できない場合があります。また一致度が80%未満の場合はエラーとなります。",
                },
                {
                  q: "無料で使えますか？",
                  a: "完全無料で利用できます。アフィリエイトリンクや広告が表示される場合があります。",
                },
              ].map(({ q, a }) => (
                <details
                  key={q}
                  className="group bg-slate-900 rounded-xl border border-slate-800 overflow-hidden"
                >
                  <summary className="flex items-center justify-between p-4 cursor-pointer select-none text-white font-medium text-sm hover:bg-slate-800/50 transition-colors">
                    {q}
                    <svg className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-4 pb-4 text-slate-400 text-sm leading-relaxed border-t border-slate-800 pt-3">
                    {a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
        active
          ? "bg-slate-900 text-white shadow-sm"
          : "text-slate-400 hover:text-slate-200"
      }`}
    >
      {children}
    </button>
  );
}
