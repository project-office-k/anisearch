export interface StreamingService {
  name: string;
  color: string;
  textColor: string;
  url: string;
  priority: number;
}

const SERVICE_META: Record<string, Omit<StreamingService, "url">> = {
  Crunchyroll: { name: "Crunchyroll", color: "#FF6B00", textColor: "#fff", priority: 1 },
  Netflix: { name: "Netflix", color: "#E50914", textColor: "#fff", priority: 2 },
  "Amazon Prime Video": { name: "Prime Video", color: "#00A8E0", textColor: "#fff", priority: 3 },
  "Prime Video": { name: "Prime Video", color: "#00A8E0", textColor: "#fff", priority: 3 },
  "Disney Plus": { name: "Disney+", color: "#0063E5", textColor: "#fff", priority: 4 },
  "Disney+": { name: "Disney+", color: "#0063E5", textColor: "#fff", priority: 4 },
  Hulu: { name: "Hulu", color: "#1CE783", textColor: "#000", priority: 5 },
  AbemaTV: { name: "ABEMA", color: "#00BAFF", textColor: "#fff", priority: 6 },
  ABEMA: { name: "ABEMA", color: "#00BAFF", textColor: "#fff", priority: 6 },
  "dAnime Store": { name: "dアニメストア", color: "#FF0033", textColor: "#fff", priority: 7 },
  "U-NEXT": { name: "U-NEXT", color: "#111", textColor: "#fff", priority: 8 },
  niconico: { name: "ニコニコ動画", color: "#FFFFFF", textColor: "#000", priority: 9 },
  "Niconico": { name: "ニコニコ動画", color: "#FFFFFF", textColor: "#000", priority: 9 },
  "Bandai Channel": { name: "バンダイチャンネル", color: "#E60026", textColor: "#fff", priority: 10 },
  HIDIVE: { name: "HIDIVE", color: "#2CAFCC", textColor: "#fff", priority: 11 },
  Funimation: { name: "Funimation", color: "#5B0BB5", textColor: "#fff", priority: 12 },
  YouTube: { name: "YouTube", color: "#FF0000", textColor: "#fff", priority: 13 },
  Bilibili: { name: "bilibili", color: "#00A1D6", textColor: "#fff", priority: 14 },
};

export function extractStreamingServices(
  externalLinks: Array<{ url: string; site: string; type: string | null }>
): StreamingService[] {
  return externalLinks
    .filter(
      (link) =>
        link.type === "STREAMING" ||
        Object.keys(SERVICE_META).includes(link.site)
    )
    .map((link) => {
      const meta = SERVICE_META[link.site];
      if (!meta) return null;
      return { ...meta, url: link.url };
    })
    .filter((s): s is StreamingService => s !== null)
    .sort((a, b) => a.priority - b.priority)
    .filter((s, i, arr) => arr.findIndex((x) => x.name === s.name) === i);
}

export const AFFILIATE_LINKS = [
  {
    name: "Crunchyroll 無料トライアル",
    url: "https://www.crunchyroll.com",
    color: "#FF6B00",
    textColor: "#fff",
    description: "月額プランで1000タイトル以上が見放題",
  },
  {
    name: "Amazon Prime Video",
    url: "https://www.amazon.co.jp/prime",
    color: "#00A8E0",
    textColor: "#fff",
    description: "30日間無料体験あり。アニメも豊富",
  },
  {
    name: "U-NEXT 31日間無料",
    url: "https://video.unext.jp",
    color: "#111",
    textColor: "#fff",
    description: "国内最大級の動画配信。アニメ充実",
  },
];
