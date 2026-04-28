"use client";

import { useState } from "react";

interface Props {
  onImageFetched: (imageUrl: string, title?: string) => void;
  disabled?: boolean;
}

const SNS_ICONS: Record<string, string> = {
  X: "𝕏",
  TikTok: "♪",
  Instagram: "📷",
};

export default function UrlInput({ onImageFetched, disabled }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFetch = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "取得に失敗しました");
        return;
      }

      onImageFetched(data.imageUrl, data.title);
    } catch {
      setError("ネットワークエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap text-xs text-slate-400">
        {Object.entries(SNS_ICONS).map(([name, icon]) => (
          <span key={name} className="flex items-center gap-1">
            <span>{icon}</span>
            <span>{name}</span>
          </span>
        ))}
        <span className="text-slate-600">の投稿URLに対応</span>
      </div>

      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          placeholder="https://x.com/... または https://tiktok.com/..."
          disabled={disabled || loading}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm
            focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors disabled:opacity-50"
        />
        <button
          onClick={handleFetch}
          disabled={disabled || loading || !url.trim()}
          className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed
            text-white font-semibold text-sm transition-colors whitespace-nowrap"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              取得中
            </span>
          ) : (
            "画像を取得"
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <p className="text-xs text-slate-500">
        ※ 投稿が非公開・ログイン必須の場合は画像を取得できません。その場合はスクリーンショットをアップロードしてください。
      </p>
    </div>
  );
}
