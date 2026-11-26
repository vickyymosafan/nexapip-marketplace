"use client";

import { useId, useState } from "react";
import { formatIdr } from "@/domain/pricing";
import type { EquityPoint } from "@/domain/types";

interface EquitySparklineProps {
  values: number[];
  height?: number;
}

export function EquitySparkline({ values, height = 42 }: EquitySparklineProps) {
  const gradId = useId();
  if (!values || values.length < 2) {
    return <div style={{ height }} className="w-full rounded bg-[#0B0C0B]" />;
  }

  const width = 220;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const areaPath = `M 0,${height} L ${points.join(" L ")} L ${width},${height} Z`;
  const linePath = `M ${points.join(" L ")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-full w-full overflow-visible"
      role="img"
      aria-label="Grafik mini pertumbuhan ekuitas Strategy Tester"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C8F970" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#C8F970" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke="#C8F970"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface EquityCurveChartProps {
  data: EquityPoint[];
  symbol: string;
}

export function EquityCurveChart({ data, symbol }: EquityCurveChartProps) {
  const gradId = useId();
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, data.length - 1));

  if (!data || data.length < 2) {
    return (
      <div className="rounded-xl border border-[#1F231F] bg-[#101210] p-6 text-sm text-[#8E958E]">
        Belum ada data kurva ekuitas Strategy Tester yang terekam.
      </div>
    );
  }

  const width = 760;
  const height = 260;
  const padX = 66;
  const padY = 20;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const allVals = data.flatMap((d) => [d.balance, d.equity]);
  const minVal = Math.min(...allVals) * 0.98;
  const maxVal = Math.max(...allVals) * 1.02;
  const range = Math.max(1, maxVal - minVal);

  const toX = (i: number) => padX + (i / (data.length - 1)) * chartW;
  const toY = (v: number) => padY + chartH - ((v - minVal) / range) * chartH;

  const balanceLine = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)},${toY(d.balance).toFixed(1)}`)
    .join(" ");

  const equityLine = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)},${toY(d.equity).toFixed(1)}`)
    .join(" ");

  const equityArea = `${equityLine} L ${toX(data.length - 1).toFixed(1)},${(
    padY + chartH
  ).toFixed(1)} L ${padX},${(padY + chartH).toFixed(1)} Z`;

  const current = data[activeIdx] ?? data[data.length - 1];
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="rounded-xl border border-[#1F231F] bg-[#101210] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#C8F970]">
            MT5 Strategy Tester • Simulasi Real-Tick {symbol}
          </p>
          <p className="mt-0.5 text-xs text-[#8E958E]">
            Modal Awal: Rp 10.000.000 • Klik atau arahkan kursor ke titik data untuk melihat saldo &amp; floating drawdown
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-1.5 font-mono text-xs tabular-nums">
          <span className="text-[#8E958E]">{current.date}</span>
          <span className="text-[#C8F970]">
            Saldo: {formatIdr(current.balance)}
          </span>
          <span className="text-[#C3C8C2]">
            Ekuitas: {formatIdr(current.equity)}
          </span>
          <span className="text-amber-400">DD: -{current.drawdownPct.toFixed(2)}%</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[540px] w-full"
          role="img"
          aria-label={`Kurva saldo dan ekuitas Strategy Tester untuk ${symbol}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridTicks.map((t) => {
            const y = padY + chartH * t;
            const val = Math.round(maxVal - range * t);
            return (
              <g key={t}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="#1F231F"
                  strokeDasharray="3 4"
                />
                <text
                  x={padX - 6}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#8E958E] font-mono text-[11px]"
                >
                  {val >= 1_000_000
                    ? `Rp ${Math.round(val / 1_000_000)}jt`
                    : `Rp ${Math.round(val / 1_000)}rb`}
                </text>
              </g>
            );
          })}

          <path d={equityArea} fill={`url(#${gradId})`} />
          <path
            d={balanceLine}
            fill="none"
            stroke="#C8F970"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={equityLine}
            fill="none"
            stroke="#C3C8C2"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Garis panduan interaktif */}
          <line
            x1={toX(activeIdx)}
            x2={toX(activeIdx)}
            y1={padY}
            y2={padY + chartH}
            stroke="#C8F970"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={toX(activeIdx)}
            cy={toY(current.balance)}
            r="5"
            fill="#C8F970"
            stroke="#090A09"
            strokeWidth="2"
          />

          {data.map((pt, i) => (
            <g key={pt.date}>
              <rect
                x={toX(i) - chartW / data.length / 2}
                y={padY}
                width={chartW / data.length}
                height={chartH}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
              />
              {i % Math.max(1, Math.floor(data.length / 6)) === 0 && (
                <text
                  x={toX(i)}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-[#8E958E] font-mono text-[11px]"
                >
                  {pt.date}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-[#8E958E]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[#C8F970]" aria-hidden="true" />
          Saldo Tertutup
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-[#C3C8C2]" aria-hidden="true" />
          Ekuitas Mengambang
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#C8F970]" aria-hidden="true" />
          Titik Audit Terpilih
        </span>
      </div>
    </div>
  );
}
