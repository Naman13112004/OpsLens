"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useTheme } from "next-themes";

interface GrowthChartProps {
  data: { priority: string; _count: { _all: number } }[];
}

export function GrowthChart({ data }: GrowthChartProps) {
  const { theme } = useTheme();

  // Sort logically
  const order = ["LOW", "MEDIUM", "HIGH", "URGENT"];
  const formattedData = [...data].sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority)).map(d => ({
    name: d.priority,
    value: d._count._all,
  }));

  if (formattedData.length === 0) {
    return <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">No data available</div>;
  }

  const barColor = theme === "dark" ? "#6366f1" : "#4f46e5"; // indigo-500 : indigo-600

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === "dark" ? "#334155" : "#e2e8f0"} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: theme === "dark" ? "#94a3b8" : "#64748b", fontSize: 12 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: theme === "dark" ? "#94a3b8" : "#64748b", fontSize: 12 }}
          />
          <Tooltip 
            cursor={{ fill: theme === "dark" ? "#1e293b" : "#f1f5f9" }}
            contentStyle={{ 
              backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
              borderColor: theme === "dark" ? "#1e293b" : "#e2e8f0",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="value" fill={barColor} radius={[4, 4, 0, 0]} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
