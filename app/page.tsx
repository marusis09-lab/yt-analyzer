"use client";

import { useState } from "react";
import VideoCard from "@/components/VideoCard";
import SentimentChart from "@/components/SentimentChart";
import TopicsSection from "@/components/TopicsSection";
import HighlightsSection from "@/components/HighlightsSection";
import type { VideoMeta } from "@/lib/youtube";
import type { AnalysisResult } from "@/lib/analyze";

interface ApiResponse {
  videoMeta: VideoMeta;
  commentCount: number;
  analysis: AnalysisResult;
  error?: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResponse | null>(null);

  async function handleAnalyze() {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error ?? "분석 중 오류가 발생했습니다.");
      } else {
        setResult(data as ApiResponse);
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleAnalyze();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg mb-4">
            <span className="text-3xl">🎬</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            YouTube 댓글 AI 분석
          </h1>
          <p className="text-gray-500 text-sm">
            YouTube 영상 URL을 입력하면 AI가 댓글을 분석하고 인사이트를 제공합니다.
          </p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2 mb-8">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 shadow-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition placeholder:text-gray-400"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !url.trim()}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                분석 중...
              </>
            ) : (
              <>
                <span>✨</span>
                분석하기
              </>
            )}
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
            <p className="text-gray-500 text-sm">댓글을 수집하고 AI가 분석하는 중입니다...</p>
            <p className="text-gray-400 text-xs">최대 30초 정도 소요될 수 있습니다.</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
            <span className="text-red-400 mt-0.5">⚠️</span>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="flex flex-col gap-5">
            <VideoCard meta={result.videoMeta} commentCount={result.commentCount} />

            {/* Summary */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="text-lg">📝</span> 여론 요약
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                {result.analysis.summary}
              </p>
            </div>

            <SentimentChart sentiment={result.analysis.sentiment} />
            <TopicsSection topics={result.analysis.topics} />
            <HighlightsSection highlights={result.analysis.highlights} />
          </div>
        )}

        {/* Empty State */}
        {!result && !loading && !error && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-sm">YouTube 영상 URL을 입력하고 분석을 시작해보세요.</p>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-10">
          YouTube Data API + OpenAI GPT-4o mini 기반 · 상위 200개 댓글 분석
        </p>
      </div>
    </div>
  );
}
