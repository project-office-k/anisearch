import { NextRequest, NextResponse } from "next/server";

const ALLOWED_IMAGE_HOSTS = [
  "pbs.twimg.com",
  "p16-sign.tiktokcdn.com",
  "p19-sign.tiktokcdn.com",
  "p16-sign-sg.tiktokcdn.com",
  "p77-sign.tiktokcdn.com",
  "cdninstagram.com",
  "scontent.cdninstagram.com",
  "lookaside.instagram.com",
  "media.trace.moe",
  "s4.anilist.co",
];

function isAllowedImageHost(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    return ALLOWED_IMAGE_HOSTS.some(
      (h) => u.hostname === h || u.hostname.endsWith(`.${h}`)
    );
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "url パラメータが必要です" }, { status: 400 });
  }

  if (!isAllowedImageHost(url)) {
    return NextResponse.json({ error: "許可されていないホストです" }, { status: 403 });
  }

  try {
    const imgRes = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; anisearth/1.0)",
        Referer: "https://www.google.com/",
      },
    });

    if (!imgRes.ok) {
      throw new Error(`画像取得エラー: ${imgRes.status}`);
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "画像ファイルではありません" }, { status: 400 });
    }

    const buffer = await imgRes.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "画像取得に失敗しました" },
      { status: 500 }
    );
  }
}
