"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from "recharts";

interface ChartDataPoint {
  date: string;
  asset: string;
  priceChange: number;
  isContrary: boolean;
  cumulativeAccuracy: number;
}

interface PredictionChartProps {
  data: ChartDataPoint[];
}

export function PredictionChart({ data }: PredictionChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        차트 데이터가 없습니다
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            label={{
              value: "가격변동(%)",
              angle: -90,
              position: "insideLeft",
              style: { fontSize: 11, fill: "hsl(var(--muted-foreground))" },
            }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            label={{
              value: "적중률(%)",
              angle: 90,
              position: "insideRight",
              style: { fontSize: 11, fill: "hsl(var(--muted-foreground))" },
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
            }}
            formatter={(value, name) => {
              const v = Number(value);
              if (name === "priceChange")
                return [`${v > 0 ? "+" : ""}${v.toFixed(2)}%`, "가격변동"];
              if (name === "cumulativeAccuracy")
                return [`${v.toFixed(1)}%`, "누적 적중률"];
              return [String(value), String(name)];
            }}
            labelFormatter={(label) => `날짜: ${label}`}
          />
          <Legend
            formatter={(value) =>
              value === "priceChange"
                ? "가격 변동"
                : value === "cumulativeAccuracy"
                  ? "누적 적중률"
                  : value
            }
          />
          <ReferenceLine yAxisId="left" y={0} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />
          <Bar yAxisId="left" dataKey="priceChange" name="priceChange" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.isContrary ? "hsl(var(--gold))" : "hsl(var(--destructive))"}
              />
            ))}
          </Bar>
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="cumulativeAccuracy"
            name="cumulativeAccuracy"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
