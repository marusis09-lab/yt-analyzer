"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { TopicItem } from "@/lib/analyze";

interface Props {
  topics: TopicItem[];
}

const PALETTE = [
  "#6366f1", "#8b5cf6", "#a78bfa", "#818cf8",
  "#c4b5fd", "#7c3aed", "#4f46e5", "#4338ca",
];

export default function TopicsSection({ topics }: Props) {
  const sorted = [...topics].sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-lg">🏷️</span> 주요 토픽
      </h3>
      <div className="flex flex-wrap gap-2 mb-5">
        {sorted.map((t, i) => (
          <span
            key={t.label}
            className="px-3 py-1 rounded-full text-sm font-medium text-white"
            style={{ background: PALETTE[i % PALETTE.length] }}
          >
            {t.label}
            <span className="ml-1 opacity-80 text-xs">×{t.count}</span>
          </span>
        ))}
      </div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical" margin={{ left: 8, right: 16 }}>
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="label"
              width={72}
              tick={{ fontSize: 12 }}
            />
            <Tooltip />
            <Bar dataKey="count" name="언급 수" radius={[0, 4, 4, 0]}>
              {sorted.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
