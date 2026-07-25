"use client"

import * as React from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, DollarSign, Calendar, ShoppingBag } from "lucide-react"
import { formatDate } from "@/lib/date-utils"

export interface DailySalesData {
  date: string          // e.g. "2026-07-25"
  formattedDate: string // e.g. "Jul 25"
  revenue: number
  transactions: number
}

interface SalesChartProps {
  data: DailySalesData[]
}

type Timeframe = "7d" | "14d" | "30d"

export function SalesChart({ data }: SalesChartProps) {
  const [timeframe, setTimeframe] = React.useState<Timeframe>("7d")

  // Filter data based on selected timeframe
  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0) return []
    const days = timeframe === "7d" ? 7 : timeframe === "14d" ? 14 : 30
    return data.slice(-days)
  }, [data, timeframe])

  // Calculate summary metrics for filtered range
  const metrics = React.useMemo(() => {
    if (filteredData.length === 0) {
      return { totalRevenue: 0, avgDaily: 0, totalTransactions: 0 }
    }
    const totalRevenue = filteredData.reduce((sum, d) => sum + d.revenue, 0)
    const totalTransactions = filteredData.reduce((sum, d) => sum + d.transactions, 0)
    const avgDaily = totalRevenue / filteredData.length
    return { totalRevenue, avgDaily, totalTransactions }
  }, [filteredData])

  const formatCurrency = (val: number) => {
    return `₱${val.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const formatYAxis = (val: number) => {
    if (val >= 1000000) return `₱${(val / 1000000).toFixed(1)}M`
    if (val >= 1000) return `₱${(val / 1000).toFixed(0)}k`
    return `₱${val}`
  }

  return (
    <Card className="shadow-sm border-border/50 col-span-full">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b bg-muted/10 pb-4">
        <div>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-500" /> Sales Overview
          </CardTitle>
          <CardDescription className="mt-1">
            Revenue trends over time
          </CardDescription>
        </div>

        {/* Timeframe Selector Buttons */}
        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-1">
          <Button
            type="button"
            variant={timeframe === "7d" ? "default" : "ghost"}
            size="sm"
            onClick={() => setTimeframe("7d")}
            className={`h-7 px-3 text-xs font-medium cursor-pointer ${
              timeframe === "7d" ? "bg-background text-foreground shadow-xs hover:bg-background" : ""
            }`}
          >
            Last 7 Days
          </Button>
          <Button
            type="button"
            variant={timeframe === "14d" ? "default" : "ghost"}
            size="sm"
            onClick={() => setTimeframe("14d")}
            className={`h-7 px-3 text-xs font-medium cursor-pointer ${
              timeframe === "14d" ? "bg-background text-foreground shadow-xs hover:bg-background" : ""
            }`}
          >
            Last 14 Days
          </Button>
          <Button
            type="button"
            variant={timeframe === "30d" ? "default" : "ghost"}
            size="sm"
            onClick={() => setTimeframe("30d")}
            className={`h-7 px-3 text-xs font-medium cursor-pointer ${
              timeframe === "30d" ? "bg-background text-foreground shadow-xs hover:bg-background" : ""
            }`}
          >
            Last 30 Days
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Metric Summary Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-emerald-500/10 shadow-xs hover:border-emerald-500/40 transition-all duration-200">
            <div className="p-2.5 rounded-lg bg-emerald-500 text-white shadow-sm shadow-emerald-500/30">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold tracking-wide uppercase">Period Revenue</p>
              <p className="text-xl font-extrabold text-foreground tabular-nums tracking-tight">
                {formatCurrency(metrics.totalRevenue)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-blue-500/10 shadow-xs hover:border-blue-500/40 transition-all duration-200">
            <div className="p-2.5 rounded-lg bg-blue-500 text-white shadow-sm shadow-blue-500/30">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-blue-700 dark:text-blue-300 font-semibold tracking-wide uppercase">Daily Average</p>
              <p className="text-xl font-extrabold text-foreground tabular-nums tracking-tight">
                {formatCurrency(metrics.avgDaily)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-purple-500/10 shadow-xs hover:border-purple-500/40 transition-all duration-200">
            <div className="p-2.5 rounded-lg bg-purple-500 text-white shadow-sm shadow-purple-500/30">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-purple-700 dark:text-purple-300 font-semibold tracking-wide uppercase">Transactions</p>
              <p className="text-xl font-extrabold text-foreground tabular-nums tracking-tight">
                {metrics.totalTransactions}
              </p>
            </div>
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={filteredData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                className="stroke-border/40"
              />

              <XAxis
                dataKey="formattedDate"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                className="text-xs fill-muted-foreground"
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={formatYAxis}
                tickMargin={10}
                className="text-xs fill-muted-foreground"
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload as DailySalesData
                    return (
                      <div className="rounded-lg border bg-popover p-3 shadow-md text-popover-foreground">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">
                          {formatDate(d.date)}
                        </p>
                        <p className="text-sm font-bold text-emerald-600 tabular-nums">
                          Revenue: {formatCurrency(d.revenue)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                          {d.transactions} transaction{d.transactions === 1 ? "" : "s"}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#salesGradient)"
                activeDot={{ r: 6, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
