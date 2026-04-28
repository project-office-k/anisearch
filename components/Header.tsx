"use client";

export default function Header() {
  return (
    <header className="w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
            A
          </div>
          <span className="text-white font-bold text-lg tracking-tight">
            アニ<span className="text-violet-400">サーチ</span>
          </span>
        </div>
        <nav className="flex items-center gap-4 text-sm text-slate-400">
          <a
            href="#how"
            className="hover:text-white transition-colors hidden sm:block"
          >
            使い方
          </a>
          <a
            href="#faq"
            className="hover:text-white transition-colors hidden sm:block"
          >
            よくある質問
          </a>
        </nav>
      </div>
    </header>
  );
}
