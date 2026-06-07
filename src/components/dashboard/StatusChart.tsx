"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useTheme } from "next-themes";

interface StatusChartProps {
  data: { status: string; _count: { _all: number } }[];
}

export function StatusChart({ data }: StatusChartProps) {
  const { theme } = useTheme();

  const formattedData = data.map((d) => ({
    name: d.status.replace("_", " "),
    value: d._count._all,
  }));

  const COLORS = {
    TODO: theme === "dark" ? "#64748b" : "#94a3b8", // slate-500 : slate-400
    "IN PROGRESS": "#3b82f6", // blue-500
    "IN REVIEW": "#f59e0b", // amber-500
    DONE: "#22c55e", // green-500
    CANCELLED: "#ef4444", // red-500
  };

  if (formattedData.length === 0) {
    return <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">No data available</div>;
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={formattedData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
          >
            {formattedData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[entry.name as keyof typeof COLORS] || "#8884d8"} 
              />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
              borderColor: theme === "dark" ? "#1e293b" : "#e2e8f0",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
            itemStyle={{ color: theme === "dark" ? "#f8fafc" : "#0f172a" }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
