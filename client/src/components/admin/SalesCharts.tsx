import React from "react";

const CHART_COLORS = [
  "#F48FB1", // rose
  "#D4AF37", // gold
  "#FB7185", // coral pink
  "#A78BFA", // lavender
  "#34D399", // mint
  "#60A5FA", // sky
];

interface PieSlice {
  label: string;
  value: number;
}

export const SimplePieChart: React.FC<{
  title: string;
  data: PieSlice[];
  formatValue?: (v: number) => string;
}> = ({ title, data, formatValue = (v) => String(v) }) => {
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <div className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-xs text-gray-400 py-12 text-center">
          Sin datos en este período.
        </p>
      </div>
    );
  }

  let cumulativePercent = 0;
  const slices = data.map((item, idx) => {
    const percent = item.value / total;
    const startAngle = cumulativePercent * 2 * Math.PI;
    cumulativePercent += percent;
    const endAngle = cumulativePercent * 2 * Math.PI;

    const x1 = Math.cos(startAngle - Math.PI / 2);
    const y1 = Math.sin(startAngle - Math.PI / 2);
    const x2 = Math.cos(endAngle - Math.PI / 2);
    const y2 = Math.sin(endAngle - Math.PI / 2);
    const largeArc = percent > 0.5 ? 1 : 0;

    const d =
      percent >= 0.999
        ? "M 0 -1 A 1 1 0 1 1 -0.001 -1 Z"
        : `M 0 0 L ${x1} ${y1} A 1 1 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return {
      ...item,
      percent,
      color: CHART_COLORS[idx % CHART_COLORS.length],
      d,
    };
  });

  return (
    <div className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-5">{title}</h3>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <svg viewBox="-1.1 -1.1 2.2 2.2" className="w-44 h-44 shrink-0">
          {slices.map((s) => (
            <path
              key={s.label}
              d={s.d}
              fill={s.color}
              stroke="#ffffff"
              strokeWidth="0.03"
            >
              <title>
                {s.label}: {formatValue(s.value)} ({Math.round(s.percent * 100)}
                %)
              </title>
            </path>
          ))}
        </svg>

        <ul className="flex-1 w-full space-y-2 text-xs">
          {slices.map((s) => (
            <li
              key={s.label}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-gray-700 truncate">{s.label}</span>
              </div>
              <span className="font-semibold text-gray-900 shrink-0">
                {formatValue(s.value)} ({Math.round(s.percent * 100)}%)
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const SalesProgressList: React.FC<{
  title: string;
  items: { label: string; value: number; subtitle?: string }[];
  formatValue?: (v: number) => string;
}> = ({ title, items, formatValue = (v) => `$${v.toFixed(2)}` }) => {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400 py-8 text-center">
          No hay ventas registradas para este filtro.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const pct = Math.min(100, Math.round((item.value / max) * 100));
            return (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-gray-800 truncate">
                    {item.label}
                  </span>
                  <span className="text-gray-600 font-semibold">
                    {formatValue(item.value)}
                    {item.subtitle ? ` · ${item.subtitle}` : ""}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-pastel-pink rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose to-gold rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
