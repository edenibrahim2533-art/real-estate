"use client"

import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { usePortalTheme } from "@/components/ee/portal-theme"

const palettes = {
  light: {
    axis: "#67766f",
    grid: "#eef1ec",
    line: "#14523c",
    area: "#1f7a4d",
    gold: "#d6a441",
    tooltipBg: "#ffffff",
    tooltipBorder: "#e6e9e3",
    tooltipText: "#13241d",
  },
  dark: {
    axis: "#94a59d",
    grid: "#26352e",
    line: "#3fae83",
    area: "#3fae83",
    gold: "#e0b45a",
    tooltipBg: "#121d19",
    tooltipBorder: "#28382f",
    tooltipText: "#e8f0eb",
  },
} as const

function useChartPalette() {
  const { theme } = usePortalTheme()
  const palette = palettes[theme]
  const axisStyle = { fontSize: 10.5, fill: palette.axis }
  const tooltipStyle = {
    borderRadius: 12,
    border: `1px solid ${palette.tooltipBorder}`,
    backgroundColor: palette.tooltipBg,
    color: palette.tooltipText,
    fontSize: 12,
    boxShadow: "0 10px 24px -18px rgba(0,0,0,0.5)",
  }
  return { palette, axisStyle, tooltipStyle }
}

export function PriceTrendChart({ data }: { data: Array<{ month: string; value: number }> }) {
  const { palette, axisStyle, tooltipStyle } = useChartPalette()
  return (
    <div className="h-[190px] w-full" role="img" aria-label="Average price per square metre trend over the last six months">
      <ResponsiveContainer height="100%" width="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="priceFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={palette.area} stopOpacity={0.35} />
              <stop offset="100%" stopColor={palette.area} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={palette.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis axisLine={false} dataKey="month" tick={axisStyle} tickLine={false} />
          <YAxis axisLine={false} domain={[80000, 120000]} tick={axisStyle} tickFormatter={(value) => `${value / 1000}K`} tickLine={false} width={46} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`ETB ${value.toLocaleString("en-US")}`, "Avg. price / m²"]} />
          <Area dataKey="value" fill="url(#priceFill)" stroke={palette.line} strokeWidth={2.4} type="monotone" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function YieldComposedChart({ data }: { data: Array<{ month: string; price: number; yield: number }> }) {
  const { palette, axisStyle, tooltipStyle } = useChartPalette()
  return (
    <div className="h-[190px] w-full" role="img" aria-label="Average property value and rental yield trend">
      <ResponsiveContainer height="100%" width="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <CartesianGrid stroke={palette.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis axisLine={false} dataKey="month" tick={axisStyle} tickLine={false} />
          <YAxis axisLine={false} tick={axisStyle} tickFormatter={(value) => `${value / 1_000_000}M`} tickLine={false} width={42} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="price" fill={palette.area} name="Avg. property value (ETB)" radius={[4, 4, 0, 0]} />
          <Line dataKey="yield" dot={{ r: 3, fill: palette.gold }} name="Rental yield (%)" stroke={palette.gold} strokeWidth={2.4} type="monotone" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LeadsChart({ data }: { data: Array<{ label: string; leads: number; conversions: number }> }) {
  const { palette, axisStyle, tooltipStyle } = useChartPalette()
  return (
    <div className="h-[180px] w-full" role="img" aria-label="Leads and conversions over the last 30 days">
      <ResponsiveContainer height="100%" width="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="leadsFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={palette.area} stopOpacity={0.35} />
              <stop offset="100%" stopColor={palette.area} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={palette.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis axisLine={false} dataKey="label" tick={axisStyle} tickLine={false} />
          <YAxis axisLine={false} tick={axisStyle} tickLine={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area dataKey="leads" fill="url(#leadsFill)" name="Leads" stroke={palette.line} strokeWidth={2.2} type="monotone" />
          <Area dataKey="conversions" fill="none" name="Conversions" stroke={palette.gold} strokeWidth={2.2} type="monotone" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
