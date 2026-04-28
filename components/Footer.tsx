export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-500 text-xs mt-20">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-slate-300 font-semibold mb-2">アニサーチについて</p>
            <p>
              SNSで見かけたアニメのシーンから作品名と視聴できる配信サービスを検索するツールです。
            </p>
          </div>
          <div>
            <p className="text-slate-300 font-semibold mb-2">プライバシー</p>
            <p>
              アップロードされた画像はシーン識別のためだけに使用され、当サービスのサーバーには保存されません。
              処理後すみやかに廃棄されます。
            </p>
          </div>
          <div>
            <p className="text-slate-300 font-semibold mb-2">利用している外部サービス</p>
            <ul className="space-y-1">
              <li>
                <a
                  href="https://trace.moe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline"
                >
                  trace.moe
                </a>{" "}
                — アニメシーン識別
              </li>
              <li>
                <a
                  href="https://anilist.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline"
                >
                  AniList
                </a>{" "}
                — アニメデータベース
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 アニサーチ. All rights reserved.</p>
          <p>
            アニメ情報の著作権は各権利者に帰属します。当サービスは非公式です。
          </p>
        </div>
      </div>
    </footer>
  );
}
