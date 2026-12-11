import React, { useState } from 'react';
import { formatPKR } from '../../lib/storage';

interface MonthlyPoint {
  month: string;
  revenue: number;
  orders: number;
}

export function AdminCharts({ monthlyData }: { monthlyData: MonthlyPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxRev = Math.max(...monthlyData.map((d) => d.revenue), 50000);
  const maxOrders = Math.max(...monthlyData.map((d) => d.orders), 10);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Revenue Bar Chart */}
      <div className="bg-white border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#141413]">
              Monthly Revenue (PKR)
            </h3>
            <p className="text-xs text-[#635E56]">6-month atelier sales trajectory</p>
          </div>
          {hoveredIdx !== null && monthlyData[hoveredIdx] && (
            <span className="font-mono text-xs font-medium text-[#141413] bg-[#FAF7F2] border border-[#E6DEC8] px-2.5 py-1 tabular-nums">
              {monthlyData[hoveredIdx].month}: {formatPKR(monthlyData[hoveredIdx].revenue)}
            </span>
          )}
        </div>

        <div className="h-56 flex items-end gap-3 pt-4 border-b border-neutral-200 pb-2">
          {monthlyData.map((point, idx) => {
            const pct = Math.max(8, Math.round((point.revenue / maxRev) * 100));
            return (
              <div
                key={point.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
              >
                <span className="font-mono text-[10px] text-[#635E56] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                  {Math.round(point.revenue / 1000)}k
                </span>
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[44px] bg-[#141413] group-hover:bg-[#A67C37] transition-colors"
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-3 pt-2">
          {monthlyData.map((point) => (
            <div key={point.month} className="flex-1 text-center text-xs text-[#635E56]">
              {point.month}
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Orders Volume Line/Bar Chart */}
      <div className="bg-white border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#141413]">Order Volume</h3>
            <p className="text-xs text-[#635E56]">Confirmed &amp; dispatched orders per month</p>
          </div>
          <span className="font-mono text-xs text-[#635E56] tabular-nums">
            Total: {monthlyData.reduce((s, d) => s + d.orders, 0)}
          </span>
        </div>

        <div className="h-56 flex items-end gap-3 pt-4 border-b border-neutral-200 pb-2">
          {monthlyData.map((point) => {
            const pct = Math.max(10, Math.round((point.orders / maxOrders) * 100));
            return (
              <div
                key={point.month}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              >
                <span className="font-mono text-[11px] font-medium text-[#141413] tabular-nums">
                  {point.orders}
                </span>
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[44px] bg-[#C69C53]/85 group-hover:bg-[#141413] transition-colors"
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-3 pt-2">
          {monthlyData.map((point) => (
            <div key={point.month} className="flex-1 text-center text-xs text-[#635E56]">
              {point.month}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
