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

export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const isAdmin = session.user.role === "ADMIN"

  // 1. Total Products
  const totalProducts = await prisma.product.count()

  // 2. Today's Sales Total
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)
  
  const todaysSales = await prisma.sale.aggregate({
    where: {
      createdAt: { gte: startOfDay }
    },
    _sum: { total: true },
    _count: { id: true }
  })

  // 3. Low Stock Items
  const lowStockItems = await prisma.product.findMany({
    where: {
      quantity: { lte: prisma.product.fields.reorderLevel }
    },
    take: 10,
    orderBy: { quantity: 'asc' }
  })

  // 4. Recent Sales
  const recentSales = await prisma.sale.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true } },
      items: { select: { quantity: true } }
    }
  })

  // 5. Total Stock Values (Admin Only)
  let totalInventoryCost = 0
  let totalRetailValue = 0
  if (isAdmin) {
    const products = await prisma.product.findMany({
      select: { costPrice: true, sellingPrice: true, quantity: true }
    })
    products.forEach(p => {
      totalInventoryCost += (Number(p.costPrice) * p.quantity)
      totalRetailValue += (Number(p.sellingPrice) * p.quantity)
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
        <Card className="shadow-sm border-border/50 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Products</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalProducts}</div>
            <p className="text-xs text-muted-foreground mt-1">Active in inventory</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today&apos;s Sales</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              ₱{Number(todaysSales._sum.total || 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{todaysSales._count.id} transactions today</p>
          </CardContent>
        </Card>

        {isAdmin && (
          <>
            <Card className="shadow-sm border-border/50 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Inventory Value</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  ₱{totalInventoryCost.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Based on cost price</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-border/50 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Stock Value</CardTitle>
                <Coins className="h-4 w-4 text-indigo-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  ₱{totalRetailValue.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Based on selling price</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Low Stock Feed */}
        <Card className="shadow-sm border-border/50 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Low Stock Alerts
            </CardTitle>
            <Link href="/products" className="text-sm text-primary font-medium hover:underline flex items-center gap-1 transition-colors">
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
                        <div className="font-medium text-foreground">{item.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{item.sku}</div>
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

        {/* Recent Sales Feed */}
        <Card className="shadow-sm border-border/50 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" /> Recent Sales
            </CardTitle>
            <Link href="/sales/history" className="text-sm text-primary font-medium hover:underline flex items-center gap-1 transition-colors">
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
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {new Date(sale.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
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
      </div>
    </div>
  )
}
