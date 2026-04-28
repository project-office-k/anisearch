"use client";

import { useCallback, useRef, useState } from "react";

interface Props {
  onImageSelect: (file: File, previewUrl: string) => void;
  disabled?: boolean;
}

export default function ImageUpload({ onImageSelect, disabled }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        alert("画像ファイルを選択してください（JPG・PNG・WebP等）");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("ファイルサイズは10MB以下にしてください");
        return;
      }
      const url = URL.createObjectURL(file);
      onImageSelect(file, url);
    },
    [onImageSelect]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onPaste = useCallback(
    (e: React.ClipboardEvent) => {
      const item = Array.from(e.clipboardData.items).find((i) =>
        i.type.startsWith("image/")
      );
      if (item) {
        const file = item.getAsFile();
        if (file) handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <div
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 outline-none
        ${isDragging
          ? "border-violet-400 bg-violet-500/10 scale-[1.02]"
          : "border-slate-600 hover:border-violet-500 hover:bg-violet-500/5"
        }
        ${disabled ? "opacity-50 pointer-events-none" : ""}
      `}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onPaste={onPaste}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      role="button"
      aria-label="画像をアップロード"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center border border-violet-500/30">
          <svg className="w-8 h-8 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>

        <div>
          <p className="text-white font-semibold text-lg">
            スクリーンショットをドロップ
          </p>
          <p className="text-slate-400 text-sm mt-1">
            またはクリックしてファイルを選択・クリップボードから貼り付け（Ctrl+V）
          </p>
        </div>

        <div className="flex gap-2 flex-wrap justify-center">
          {["JPG", "PNG", "WebP", "GIF"].map((ext) => (
            <span key={ext} className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-xs font-mono">
              {ext}
            </span>
          ))}
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-xs">最大10MB</span>
        </div>
      </div>
    </div>
  );
}
