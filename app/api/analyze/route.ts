import { NextRequest, NextResponse } from "next/server";
import { extractVideoId, fetchVideoMeta, fetchComments } from "@/lib/youtube";
import { analyzeComments } from "@/lib/analyze";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url } = body as { url?: string };

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL을 입력해주세요." }, { status: 400 });
    }

    const videoId = extractVideoId(url.trim());
    if (!videoId) {
      return NextResponse.json(
        { error: "유효한 YouTube URL이 아닙니다." },
        { status: 400 }
      );
    }

    const ytKey = process.env.YOUTUBE_API_KEY;
    const oaiKey = process.env.OPENAI_API_KEY;

    if (!ytKey || !oaiKey) {
      return NextResponse.json(
        { error: "서버 API 키가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const videoMeta = await fetchVideoMeta(videoId, ytKey);

    if (videoMeta.commentCount === 0) {
      return NextResponse.json(
        { error: "이 영상에는 댓글이 없습니다." },
        { status: 400 }
      );
    }

    const comments = await fetchComments(videoId, ytKey, 200);

    if (comments.length === 0) {
      return NextResponse.json(
        { error: "댓글을 불러올 수 없습니다. 댓글이 비활성화되어 있을 수 있습니다." },
        { status: 400 }
      );
    }

    const analysis = await analyzeComments(comments, videoMeta.title, oaiKey);

    return NextResponse.json({
      videoMeta,
      commentCount: comments.length,
      analysis,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    console.error("[analyze API error]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
