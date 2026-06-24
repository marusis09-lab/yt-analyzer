"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { SentimentResult } from "@/lib/analyze";

interface Props {
  sentiment: SentimentResult;
}

const COLORS = ["#22c55e", "#ef4444", "#94a3b8"];
const LABELS = ["긍정", "부정", "중립"];

export default function SentimentChart({ sentiment }: Props) {
  const data = [
    { name: "긍정", value: sentiment.positive },
    { name: "부정", value: sentiment.negative },
    { name: "중립", value: sentiment.neutral },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-lg">😊</span> 감정 분석
      </h3>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="w-full sm:w-56 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value}%`, ""]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col gap-3 flex-1 w-full">
          {data.map((item, i) => (
            <div key={item.name} className="flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: COLORS[i] }}
              />
              <span className="text-sm text-gray-600 w-8">{LABELS[i]}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${item.value}%`,
                    background: COLORS[i],
                  }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-700 w-10 text-right">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
