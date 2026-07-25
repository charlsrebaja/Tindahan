import { Metadata } from "next"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Package, TrendingUp, AlertTriangle, Clock, ArrowRight, DollarSign, Coins } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SalesChart, DailySalesData } from "./sales-chart"


export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const isAdmin = session.user.role === "ADMIN"

  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
  thirtyDaysAgo.setHours(0, 0, 0, 0)

  // Run all independent queries concurrently in a single Promise.all
  const [
    totalProducts,
    todaysSales,
    lowStockItems,
    recentSales,
    salesInRange,
    stockAggregates,
  ] = await Promise.all([
    // 1. Total Products
    prisma.product.count(),
    // 2. Today's Sales Total
    prisma.sale.aggregate({
      where: { createdAt: { gte: startOfDay } },
      _sum: { total: true },
      _count: { id: true },
    }),
    // 3. Low Stock Items
    prisma.product.findMany({
      where: { quantity: { lte: prisma.product.fields.reorderLevel } },
      take: 10,
      orderBy: { quantity: "asc" },
    }),
    // 4. Recent Sales
    prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true } },
        items: { select: { quantity: true } },
      },
    }),
    // 5. Past 30 Days Sales Data for Chart
    prisma.sale.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { total: true, createdAt: true },
    }),
    // 6. Total Stock Values via SQL Aggregation (Admin Only)
    isAdmin
      ? prisma.$queryRaw<Array<{ total_cost: number | null; total_retail: number | null }>>`
          SELECT 
            SUM("costPrice" * "quantity") as total_cost,
            SUM("sellingPrice" * "quantity") as total_retail
          FROM "Product"
        `
      : Promise.resolve(null),
  ])

  let totalInventoryCost = 0
  let totalRetailValue = 0
  if (isAdmin && stockAggregates && stockAggregates.length > 0) {
    totalInventoryCost = Number(stockAggregates[0].total_cost || 0)
    totalRetailValue = Number(stockAggregates[0].total_retail || 0)
  }

  const salesMap = new Map<string, { revenue: number; transactions: number }>()
  salesInRange.forEach((sale) => {
    const dateKey = sale.createdAt.toISOString().split("T")[0]
    const existing = salesMap.get(dateKey) || { revenue: 0, transactions: 0 }
    salesMap.set(dateKey, {
      revenue: existing.revenue + Number(sale.total),
      transactions: existing.transactions + 1,
    })
  })

  const salesChartData: DailySalesData[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateKey = d.toISOString().split("T")[0]
    const formattedDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    const stat = salesMap.get(dateKey) || { revenue: 0, transactions: 0 }
    salesChartData.push({
      date: dateKey,
      formattedDate,
      revenue: stat.revenue,
      transactions: stat.transactions,
    })
  }


  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Here is what&apos;s happening with your store today.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Products Card */}
        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 shadow-xl shadow-blue-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-600/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-100">Total Products</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <Package className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">{totalProducts}</div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-blue-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>Active in inventory</span>
            </div>
          </CardContent>
        </Card>

        {/* Today's Sales Card */}
        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 shadow-xl shadow-emerald-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-600/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-100">Today&apos;s Sales</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
              ₱{Number(todaysSales._sum.total || 0).toFixed(2)}
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-emerald-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>{todaysSales._count.id} transactions today</span>
            </div>
          </CardContent>
        </Card>

        {isAdmin && (
          <>
            {/* Total Inventory Value Card */}
            <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-900 shadow-xl shadow-purple-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-600/30">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-purple-100">Total Inventory Value</CardTitle>
                <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
                  <DollarSign className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
                  ₱{totalInventoryCost.toFixed(2)}
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-purple-100 border border-white/10 backdrop-blur-sm mt-3">
                  <span>Based on cost price</span>
                </div>
              </CardContent>
            </Card>

            {/* Total Stock Value Card */}
            <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 shadow-xl shadow-amber-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/30">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-100">Total Stock Value</CardTitle>
                <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
                  <Coins className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
                  ₱{totalRetailValue.toFixed(2)}
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-amber-100 border border-white/10 backdrop-blur-sm mt-3">
                  <span>Based on selling price</span>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Sales Overview Chart */}
      <SalesChart data={salesChartData} />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Sales Feed */}
        <Card className="shadow-sm border-border/50 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" /> Recent Sales
            </CardTitle>
            <Link href="/sales/history" className="text-sm text-primary font-medium hover:underline flex items-center gap-1 transition-colors cursor-pointer">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold">Time</TableHead>
                  <TableHead className="font-semibold">Cashier</TableHead>
                  <TableHead className="text-right font-semibold">Items</TableHead>
                  <TableHead className="text-right font-semibold">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-10 h-32">
                      No recent sales.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentSales.map((sale) => {
                    const totalItems = sale.items.reduce((sum, i) => sum + i.quantity, 0)
                    return (
                      <TableRow key={sale.id} className="transition-colors hover:bg-muted/50">
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground" suppressHydrationWarning>
                          {new Date(sale.createdAt).toLocaleTimeString("en-US", {hour: '2-digit', minute:'2-digit'})}
                        </TableCell>
                        <TableCell className="font-medium text-foreground">{sale.user.name}</TableCell>
                        <TableCell className="text-right tabular-nums">{totalItems}</TableCell>
                        <TableCell className="text-right font-semibold text-emerald-600 tabular-nums">
                          ₱{Number(sale.total).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Low Stock Feed */}
        <Card className="shadow-sm border-border/50 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Low Stock Alerts
            </CardTitle>
            <Link href="/products" className="text-sm text-primary font-medium hover:underline flex items-center gap-1 transition-colors cursor-pointer">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold">Product</TableHead>
                  <TableHead className="text-right font-semibold">Stock</TableHead>
                  <TableHead className="text-right font-semibold">Reorder Level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-32">
                      All products are sufficiently stocked.
                    </TableCell>
                  </TableRow>
                ) : (
                  lowStockItems.map((item) => (
                    <TableRow key={item.id} className="transition-colors hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
                            {item.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-4 w-4 text-muted-foreground/60" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-foreground">{item.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">{item.sku}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="destructive" className="font-bold tabular-nums">
                          {item.quantity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">{item.reorderLevel}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
