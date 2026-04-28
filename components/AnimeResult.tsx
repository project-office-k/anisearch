"use client";

import Image from "next/image";
import { AniListMedia, formatStatus, formatSeason, formatFormat, stripHtml } from "@/lib/anilist";
import { StreamingService, AFFILIATE_LINKS } from "@/lib/streaming";
import { formatTime } from "@/lib/tracemoe";

interface Props {
  similarity: number;
  episode: number | string | null;
  from: number;
  to: number;
  previewImage: string;
  anilist: AniListMedia;
  streamingServices: StreamingService[];
}

export default function AnimeResult({
  similarity,
  episode,
  from,
  previewImage,
  anilist,
  streamingServices,
}: Props) {
  const title = anilist.title.native || anilist.title.romaji || anilist.title.english || "不明";
  const romaji = anilist.title.romaji;
  const description = anilist.description ? stripHtml(anilist.description) : null;
  const coverImage = anilist.coverImage.extraLarge || anilist.coverImage.large;
  const similarityPct = Math.round(similarity * 100);

  const similarityColor =
    similarityPct >= 95 ? "text-green-400" :
    similarityPct >= 85 ? "text-yellow-400" :
    "text-orange-400";

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]">
      {/* 一致度バッジ */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={`text-2xl font-bold ${similarityColor}`}>
          一致度 {similarityPct}%
        </span>
        {episode != null && (
          <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-sm">
            第{episode}話 {formatTime(from)}
          </span>
        )}
        <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-sm">
          {formatFormat(anilist.format)}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        {/* カバー画像 */}
        <div className="space-y-3">
          {coverImage && (
            <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden">
              <Image
                src={coverImage}
                alt={title}
                fill
                className="object-cover"
                sizes="200px"
                unoptimized
              />
            </div>
          )}
          {/* シーン画像 */}
          {previewImage && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700">
              <Image
                src={previewImage}
                alt="該当シーン"
                fill
                className="object-cover"
                sizes="200px"
                unoptimized
              />
              <div className="absolute bottom-0 inset-x-0 bg-black/60 text-xs text-slate-300 px-2 py-1 text-center">
                該当シーン
              </div>
            </div>
          )}
        </div>

        {/* 詳細情報 */}
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-white leading-tight">{title}</h2>
            {romaji && title !== romaji && (
              <p className="text-slate-400 text-sm mt-1">{romaji}</p>
            )}
            {anilist.title.english && (
              <p className="text-slate-500 text-xs mt-0.5">{anilist.title.english}</p>
            )}
          </div>

          {/* メタ情報 */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <MetaItem label="ステータス" value={formatStatus(anilist.status)} />
            <MetaItem label="シーズン" value={formatSeason(anilist.season, anilist.seasonYear)} />
            {anilist.episodes && (
              <MetaItem label="話数" value={`全${anilist.episodes}話`} />
            )}
            {anilist.averageScore && (
              <MetaItem label="評価" value={`★ ${(anilist.averageScore / 10).toFixed(1)}`} />
            )}
            {anilist.studios.nodes[0] && (
              <MetaItem label="制作" value={anilist.studios.nodes[0].name} />
            )}
          </div>

          {/* ジャンル */}
          {anilist.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {anilist.genres.slice(0, 6).map((g) => (
                <span
                  key={g}
                  className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-700"
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          {/* あらすじ */}
          {description && (
            <div className="text-slate-400 text-sm leading-relaxed line-clamp-5">
              {description}
            </div>
          )}
        </div>
      </div>

      {/* 配信サービス */}
      <div className="space-y-3">
        <h3 className="text-white font-semibold text-lg flex items-center gap-2">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-violet-500 to-pink-500 inline-block" />
          視聴できる配信サービス
        </h3>
        {streamingServices.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {streamingServices.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl font-semibold text-sm transition-transform hover:scale-105 active:scale-95 shadow-lg"
                style={{ backgroundColor: s.color, color: s.textColor }}
              >
                {s.name}
              </a>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 text-slate-400 text-sm">
            現在この作品の配信情報は見つかりませんでした。各サービスで直接検索してみてください。
          </div>
        )}
      </div>

      {/* アフィリエイト */}
      <div className="space-y-3">
        <h3 className="text-white font-semibold text-lg flex items-center gap-2">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-pink-500 to-orange-400 inline-block" />
          無料で視聴を始めよう
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AFFILIATE_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="p-4 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-800 transition-colors group"
            >
              <div
                className="text-sm font-bold mb-1 group-hover:underline"
                style={{ color: link.color }}
              >
                {link.name}
              </div>
              <div className="text-xs text-slate-400">{link.description}</div>
            </a>
          ))}
        </div>
        <p className="text-xs text-slate-600">※ アフィリエイトリンクを含みます</p>
      </div>

      {/* AniListリンク */}
      <div className="flex gap-3 flex-wrap">
        <a
          href={`https://anilist.co/anime/${anilist.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
        >
          AniList で詳細を見る
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        {anilist.idMal && (
          <a
            href={`https://myanimelist.net/anime/${anilist.idMal}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            MyAnimeList で見る
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-slate-200 text-sm font-medium">{value}</span>
    </div>
  );
}
