import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = [
  "x.com",
  "twitter.com",
  "t.co",
  "tiktok.com",
  "instagram.com",
  "pbs.twimg.com",
  "p16-sign.tiktokcdn.com",
  "p19-sign.tiktokcdn.com",
  "cdninstagram.com",
  "scontent.cdninstagram.com",
];

function isAllowedUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    return ALLOWED_HOSTS.some(
      (h) => u.hostname === h || u.hostname.endsWith(`.${h}`)
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URLが無効です" }, { status: 400 });
    }

    if (!isAllowedUrl(url)) {
      return NextResponse.json(
        { error: "対応していないURLです。X・TikTok・Instagramのみ対応しています。" },
        { status: 400 }
      );
    }

    const pageRes = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; Twitterbot/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });

    if (!pageRes.ok) {
      throw new Error(`ページ取得エラー: ${pageRes.status}`);
    }

    const html = await pageRes.text();

    const ogImage =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i)?.[1];

    if (!ogImage) {
      return NextResponse.json(
        { error: "この投稿から画像を取得できませんでした。スクリーンショットを直接アップロードしてください。" },
        { status: 404 }
      );
    }

    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i)?.[1] ||
      "";

    return NextResponse.json({ imageUrl: ogImage, title: ogTitle });
  } catch (err) {
    console.error("[fetch-url]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "URL取得中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
