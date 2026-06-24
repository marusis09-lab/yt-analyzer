import OpenAI from "openai";
import type { Comment } from "./youtube";

export interface SentimentResult {
  positive: number;
  negative: number;
  neutral: number;
}

export interface TopicItem {
  label: string;
  count: number;
}

export interface HighlightItem {
  text: string;
  reason: string;
}

export interface AnalysisResult {
  sentiment: SentimentResult;
  summary: string;
  topics: TopicItem[];
  highlights: HighlightItem[];
}

export async function analyzeComments(
  comments: Comment[],
  videoTitle: string,
  apiKey: string
): Promise<AnalysisResult> {
  const client = new OpenAI({ apiKey });

  // trim to avoid token overflow — use top 150 by like count
  const sorted = [...comments].sort((a, b) => b.likeCount - a.likeCount);
  const top = sorted.slice(0, 150);
  const commentList = top
    .map((c, i) => `${i + 1}. ${c.text}`)
    .join("\n");

  const systemPrompt = `당신은 YouTube 댓글 분석 전문가입니다. 사용자가 제공한 댓글 목록을 분석하여 JSON 형식으로 결과를 반환해주세요.
반드시 한국어로 답변하고, 정확히 지정된 JSON 스키마를 따르세요.`;

  const userPrompt = `다음은 YouTube 영상 "${videoTitle}"의 댓글 ${top.length}개입니다.

${commentList}

위 댓글들을 분석하여 다음 형식의 JSON을 반환해주세요:
{
  "sentiment": {
    "positive": <긍정 댓글 비율 0-100 정수>,
    "negative": <부정 댓글 비율 0-100 정수>,
    "neutral": <중립 댓글 비율 0-100 정수>
  },
  "summary": "<전체 여론을 2-4문장으로 요약>",
  "topics": [
    { "label": "<주요 토픽/키워드>", "count": <언급 횟수 추정 정수> },
    ...최대 8개
  ],
  "highlights": [
    { "text": "<대표 댓글 원문>", "reason": "<선택 이유 한 문장>" },
    ...5개
  ]
}

주의: sentiment의 positive + negative + neutral 합계는 반드시 100이 되어야 합니다.`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("OpenAI 응답이 비어 있습니다.");

  const parsed = JSON.parse(content) as AnalysisResult;

  // ensure sentiment sums to 100
  const s = parsed.sentiment;
  const total = s.positive + s.negative + s.neutral;
  if (total !== 100 && total > 0) {
    const diff = 100 - total;
    s.neutral += diff;
  }

  return parsed;
}
