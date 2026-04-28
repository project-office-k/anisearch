export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-violet-500 animate-spin" />
        <div className="absolute inset-3 rounded-full border-4 border-transparent border-t-pink-500 animate-spin-slow" />
      </div>
      <div className="text-center">
        <p className="text-white font-semibold text-lg">アニメを検索中...</p>
        <p className="text-slate-400 text-sm mt-1">
          AIがシーンを解析しています。しばらくお待ちください
        </p>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
