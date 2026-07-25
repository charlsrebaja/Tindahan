"use client"

import * as React from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { BarChart3, Loader2, TrendingUp, DollarSign, PiggyBank } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { formatDate } from "@/lib/date-utils"

export interface SalesTrendData {
  date: string // e.g. "2026-07-24"
  revenue: number
  profit?: number | null
}

interface SalesTrendChartProps {
  data: SalesTrendData[]
  isAdmin: boolean
  isLoading: boolean
}

export function SalesTrendChart({ data, isAdmin, isLoading }: SalesTrendChartProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const formattedData = React.useMemo(() => {
    return data.map((item) => {
      const dateObj = new Date(item.date + "T00:00:00")
      const formattedDate = isNaN(dateObj.getTime())
        ? item.date
        : dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" })

      return {
        ...item,
        formattedDate,
        profit: item.profit ?? 0,
      }
    })
  }, [data])

  const totals = React.useMemo(() => {
    const totalRevenue = data.reduce((acc, curr) => acc + curr.revenue, 0)
    const totalProfit = data.reduce((acc, curr) => acc + (curr.profit || 0), 0)
    return { totalRevenue, totalProfit }
  }, [data])

  const formatCurrency = (val: number) => {
    return `₱${val.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const formatYAxis = (val: number) => {
    if (val >= 1000000) return `₱${(val / 1000000).toFixed(1)}M`
    if (val >= 1000) return `₱${(val / 1000).toFixed(0)}k`
    return `₱${val}`
  }

  return (
    <Card className="shadow-xs border-border/60">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Sales Trend
          </CardTitle>
          <CardDescription className="mt-1">
            Visual bar graph breakdown of daily sales performance
          </CardDescription>
        </div>

        {/* Quick Summary Badges inside Header */}
        {!isLoading && data.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-background/80 text-xs shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="text-muted-foreground font-medium">Total Revenue:</span>
              <span className="font-bold text-foreground tabular-nums">{formatCurrency(totals.totalRevenue)}</span>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-emerald-500/10 border-emerald-500/20 text-xs shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">Total Profit:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatCurrency(totals.totalProfit)}</span>
              </div>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-6">
        {isLoading ? (
          <div className="h-[320px] w-full flex items-center justify-center text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : !mounted || formattedData.length === 0 ? (
          <div className="h-[320px] w-full flex flex-col items-center justify-center gap-2 text-muted-foreground border border-dashed rounded-xl bg-muted/10">
            <BarChart3 className="h-10 w-10 stroke-[1.5] text-muted-foreground/50" />
            <p className="text-sm font-medium">No sales trend data available for the selected period.</p>
          </div>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={formattedData}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
                barGap={6}
              >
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
                      const d = payload[0].payload as SalesTrendData & { formattedDate: string }
                      return (
                        <div className="rounded-xl border bg-popover/95 backdrop-blur-xs p-3.5 shadow-xl text-popover-foreground space-y-1.5 border-border">
                          <p className="text-xs font-semibold text-muted-foreground border-b pb-1">
                            {formatDate(d.date)}
                          </p>
                          <div className="flex items-center justify-between gap-4 text-xs">
                            <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                              <span className="h-2 w-2 rounded-full bg-blue-500" /> Revenue:
                            </span>
                            <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                              {formatCurrency(d.revenue)}
                            </span>
                          </div>
                          {isAdmin && d.profit !== undefined && d.profit !== null && (
                            <div className="flex items-center justify-between gap-4 text-xs">
                              <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Profit:
                              </span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                                {formatCurrency(d.profit)}
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    }
                    return null
                  }}
                />

                {isAdmin && <Legend wrapperStyle={{ paddingTop: "12px", fontSize: "12px" }} />}

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />

                {isAdmin && (
                  <Bar
                    dataKey="profit"
                    name="Profit"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
