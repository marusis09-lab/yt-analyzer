export interface VideoMeta {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  commentCount: number;
}

export interface Comment {
  text: string;
  likeCount: number;
  publishedAt: string;
}

export function extractVideoId(url: string): string | null {
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /shorts\/([a-zA-Z0-9_-]{11})/,
    /embed\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  // bare 11-char id
  if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) return url.trim();
  return null;
}

export async function fetchVideoMeta(videoId: string, apiKey: string): Promise<VideoMeta> {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);
  const data = await res.json();

  if (!data.items || data.items.length === 0) {
    throw new Error("영상을 찾을 수 없습니다. URL을 다시 확인해주세요.");
  }

  const item = data.items[0];
  return {
    videoId,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    thumbnailUrl:
      item.snippet.thumbnails?.maxres?.url ||
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.medium?.url ||
      "",
    commentCount: parseInt(item.statistics?.commentCount ?? "0", 10),
  };
}

export async function fetchComments(
  videoId: string,
  apiKey: string,
  maxComments = 200
): Promise<Comment[]> {
  const comments: Comment[] = [];
  let pageToken: string | undefined;

  while (comments.length < maxComments) {
    const perPage = Math.min(100, maxComments - comments.length);
    let url =
      `https://www.googleapis.com/youtube/v3/commentThreads` +
      `?part=snippet&videoId=${videoId}&maxResults=${perPage}` +
      `&order=relevance&textFormat=plainText&key=${apiKey}`;
    if (pageToken) url += `&pageToken=${pageToken}`;

    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      // comments disabled or quota exceeded
      const reason = body?.error?.errors?.[0]?.reason ?? res.status;
      if (reason === "commentsDisabled") {
        throw new Error("이 영상은 댓글이 비활성화되어 있습니다.");
      }
      if (res.status === 403) {
        throw new Error("YouTube API 쿼터를 초과했거나 접근이 거부되었습니다.");
      }
      throw new Error(`YouTube API error: ${res.status}`);
    }

    const data = await res.json();
    for (const item of data.items ?? []) {
      const top = item.snippet?.topLevelComment?.snippet;
      if (top?.textDisplay) {
        comments.push({
          text: top.textDisplay,
          likeCount: top.likeCount ?? 0,
          publishedAt: top.publishedAt ?? "",
        });
      }
    }

    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  return comments;
}
