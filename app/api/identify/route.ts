import { NextRequest, NextResponse } from "next/server";
import { fetchAniListMedia } from "@/lib/anilist";
import { extractStreamingServices } from "@/lib/streaming";

const SIMILARITY_THRESHOLD = 0.80;
const MAX_FILE_SIZE_MB = 10;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get("image") as File | null;

    if (!image) {
      return NextResponse.json({ error: "画像ファイルが見つかりません" }, { status: 400 });
    }

    if (image.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return NextResponse.json(
        { error: `ファイルサイズは${MAX_FILE_SIZE_MB}MB以下にしてください` },
        { status: 400 }
      );
    }

    // 画像はメモリ上で処理され、サーバーには保存されません
    const traceMoeForm = new FormData();
    traceMoeForm.append("image", image);

    const traceMoeRes = await fetch("https://api.trace.moe/search?anilistInfo", {
      method: "POST",
      body: traceMoeForm,
    });

    if (!traceMoeRes.ok) {
      const errText = await traceMoeRes.text();
      throw new Error(`trace.moe エラー (${traceMoeRes.status}): ${errText}`);
    }

    const traceMoeData = await traceMoeRes.json();

    if (traceMoeData.error) {
      throw new Error(traceMoeData.error);
    }

    const results = (traceMoeData.result ?? []) as Array<{
      anilist: { id: number; idMal: number; title: Record<string, string | null>; isAdult: boolean };
      filename: string;
      episode: number | string | null;
      from: number;
      to: number;
      similarity: number;
      video: string;
      image: string;
    }>;

    if (results.length === 0) {
      return NextResponse.json(
        { error: "アニメのシーンを検出できませんでした。別の画像をお試しください。" },
        { status: 404 }
      );
    }

    const best = results[0];

    if (best.similarity < SIMILARITY_THRESHOLD) {
      return NextResponse.json(
        {
          error: `一致度が低すぎます（${Math.round(best.similarity * 100)}%）。アニメのシーンが鮮明に写った画像を使用してください。`,
          similarity: best.similarity,
        },
        { status: 422 }
      );
    }

    const anilistId = typeof best.anilist === "object" ? best.anilist.id : best.anilist;
    const anilistData = await fetchAniListMedia(anilistId);

    if (!anilistData) {
      throw new Error("アニメ情報の取得に失敗しました");
    }

    const streamingServices = extractStreamingServices(anilistData.externalLinks);

    return NextResponse.json({
      result: {
        similarity: best.similarity,
        episode: best.episode,
        from: best.from,
        to: best.to,
        previewImage: best.image,
        anilist: anilistData,
        streamingServices,
      },
    });
  } catch (err) {
    console.error("[identify]", err);
    const message = err instanceof Error ? err.message : "識別中にエラーが発生しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

