import Image from "next/image";
import type { VideoMeta } from "@/lib/youtube";

interface Props {
  meta: VideoMeta;
  commentCount: number;
}

export default function VideoCard({ meta, commentCount }: Props) {
  return (
    <div className="flex gap-4 items-start bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      {meta.thumbnailUrl && (
        <div className="relative w-40 h-24 flex-shrink-0 rounded-xl overflow-hidden">
          <Image
            src={meta.thumbnailUrl}
            alt={meta.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}
      <div className="flex flex-col gap-1 min-w-0">
        <h2 className="font-semibold text-gray-900 text-base leading-snug line-clamp-2">
          {meta.title}
        </h2>
        <p className="text-sm text-gray-500">{meta.channelTitle}</p>
        <div className="flex gap-3 mt-1 text-xs text-gray-400">
          <span>💬 분석된 댓글 <strong className="text-gray-700">{commentCount.toLocaleString()}개</strong></span>
          {meta.commentCount > 0 && (
            <span>전체 {meta.commentCount.toLocaleString()}개</span>
          )}
        </div>
      </div>
    </div>
  );
}
