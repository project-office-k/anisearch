export interface TraceMoeAnilist {
  id: number;
  idMal: number;
  title: {
    native: string | null;
    romaji: string | null;
    english: string | null;
  };
  synonyms: string[];
  isAdult: boolean;
}

export interface TraceMoeResult {
  anilist: TraceMoeAnilist;
  filename: string;
  episode: number | string | null;
  from: number;
  to: number;
  similarity: number;
  video: string;
  image: string;
}

export interface TraceMoeResponse {
  frameCount: number;
  error: string;
  result: TraceMoeResult[];
}

export async function searchByImageFile(file: File): Promise<TraceMoeResult[]> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("https://api.trace.moe/search?anilistInfo", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`trace.moe API エラー (${res.status}): ${text}`);
  }

  const data: TraceMoeResponse = await res.json();

  if (data.error) throw new Error(data.error);

  return data.result;
}

export async function searchByImageBuffer(
  buffer: ArrayBuffer,
  mimeType: string
): Promise<TraceMoeResult[]> {
  const blob = new Blob([buffer], { type: mimeType });
  const file = new File([blob], "image.jpg", { type: mimeType });
  return searchByImageFile(file);
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
