export interface AniListTitle {
  native: string | null;
  romaji: string | null;
  english: string | null;
}

export interface AniListExternalLink {
  url: string;
  site: string;
  type: string | null;
  language: string | null;
  color: string | null;
  icon: string | null;
}

export interface AniListMedia {
  id: number;
  idMal: number | null;
  title: AniListTitle;
  description: string | null;
  coverImage: {
    large: string | null;
    extraLarge: string | null;
    color: string | null;
  };
  bannerImage: string | null;
  genres: string[];
  status: string | null;
  season: string | null;
  seasonYear: number | null;
  episodes: number | null;
  duration: number | null;
  averageScore: number | null;
  popularity: number | null;
  format: string | null;
  externalLinks: AniListExternalLink[];
  studios: {
    nodes: Array<{ name: string }>;
  };
  nextAiringEpisode: {
    episode: number;
    airingAt: number;
  } | null;
}

const ANILIST_QUERY = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    idMal
    title { native romaji english }
    description(asHtml: false)
    coverImage { large extraLarge color }
    bannerImage
    genres
    status
    season
    seasonYear
    episodes
    duration
    averageScore
    popularity
    format
    externalLinks { url site type language color icon }
    studios(isMain: true) { nodes { name } }
    nextAiringEpisode { episode airingAt }
  }
}
`;

export async function fetchAniListMedia(id: number): Promise<AniListMedia | null> {
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query: ANILIST_QUERY, variables: { id } }),
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error(`AniList API エラー: ${res.status}`);

  const json = await res.json();
  return json.data?.Media ?? null;
}

export function formatStatus(status: string | null): string {
  const map: Record<string, string> = {
    FINISHED: "完結",
    RELEASING: "放送中",
    NOT_YET_RELEASED: "放送前",
    CANCELLED: "中止",
    HIATUS: "休止中",
  };
  return status ? (map[status] ?? status) : "不明";
}

export function formatSeason(season: string | null, year: number | null): string {
  const seasonMap: Record<string, string> = {
    WINTER: "冬",
    SPRING: "春",
    SUMMER: "夏",
    FALL: "秋",
  };
  const s = season ? (seasonMap[season] ?? season) : "";
  return year ? `${year}年${s}` : s || "不明";
}

export function formatFormat(format: string | null): string {
  const map: Record<string, string> = {
    TV: "TVアニメ",
    TV_SHORT: "TVショート",
    MOVIE: "映画",
    SPECIAL: "スペシャル",
    OVA: "OVA",
    ONA: "ONA",
    MUSIC: "ミュージック",
  };
  return format ? (map[format] ?? format) : "不明";
}

export function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}
