"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Recharts is loaded only on screens that have real data to plot (dynamic import, no SSR).
// Colours are paired with a legend and axis labels so meaning never depends on colour alone.
export default function DailyChart({ rows, bars }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Chart of bookings per day">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#C6A052" strokeOpacity={0.15} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#102B50" }} stroke="#C6A052" strokeOpacity={0.3} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#102B50" }} stroke="#C6A052" strokeOpacity={0.3} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid rgba(198, 160, 82, 0.2)', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} />
          <Legend />
          {bars.map((bar) => (
            <Bar key={bar.key} dataKey={bar.key} name={bar.name} fill={bar.color} radius={[6, 6, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
