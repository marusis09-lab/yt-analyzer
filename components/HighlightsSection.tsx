import type { HighlightItem } from "@/lib/analyze";

interface Props {
  highlights: HighlightItem[];
}

export default function HighlightsSection({ highlights }: Props) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-lg">⭐</span> 대표 댓글
      </h3>
      <div className="flex flex-col gap-3">
        {highlights.map((h, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-100 bg-gray-50 p-4 flex flex-col gap-1"
          >
            <p className="text-gray-800 text-sm leading-relaxed">
              &ldquo;{h.text}&rdquo;
            </p>
            <p className="text-xs text-indigo-500 font-medium">{h.reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
