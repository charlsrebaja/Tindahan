import { Metadata } from "next"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Package, TrendingUp, AlertTriangle, Clock, ArrowRight } from "lucide-react"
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

  // 5. Total Stock Value (Admin Only)
  let totalStockValue = 0
  if (isAdmin) {
    const products = await prisma.product.findMany({
      select: { costPrice: true, quantity: true }
    })
    totalStockValue = products.reduce((sum, p) => sum + (Number(p.costPrice) * p.quantity), 0)
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {session.user.name}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-md border bg-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground">Total Products</h3>
            <Package className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-3xl font-bold">{totalProducts}</div>
        </div>

        <div className="rounded-md border bg-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-muted-foreground">Today&apos;s Sales</h3>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            ${Number(todaysSales._sum.total || 0).toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground mt-2">{todaysSales._count.id} transactions today</p>
        </div>

        {isAdmin && (
          <div className="rounded-md border bg-card p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-muted-foreground">Total Inventory Value</h3>
              <div className="h-5 w-5 flex items-center justify-center text-muted-foreground font-bold">$</div>
            </div>
            <div className="text-3xl font-bold">
              ${totalStockValue.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Based on cost price</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        {/* Low Stock Feed */}
        <div className="rounded-md border bg-card flex flex-col">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-amber-500" /> Low Stock Alerts
            </h2>
            <Link href="/products" className="text-sm text-blue-600 hover:underline flex items-center">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="p-0 flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Reorder At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      All products are sufficiently stocked.
                    </TableCell>
                  </TableRow>
                ) : (
                  lowStockItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.name}
                        <span className="block text-xs text-muted-foreground">{item.sku}</span>
                      </TableCell>
                      <TableCell className="text-right font-bold text-red-600">{item.quantity}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{item.reorderLevel}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Recent Sales Feed */}
        <div className="rounded-md border bg-card flex flex-col">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center">
              <Clock className="mr-2 h-5 w-5 text-blue-500" /> Recent Sales
            </h2>
            <Link href="/sales/history" className="text-sm text-blue-600 hover:underline flex items-center">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="p-0 flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Cashier</TableHead>
                  <TableHead className="text-right">Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No recent sales.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentSales.map((sale) => {
                    const totalItems = sale.items.reduce((sum, i) => sum + i.quantity, 0)
                    return (
                      <TableRow key={sale.id}>
                        <TableCell className="whitespace-nowrap text-sm">
                          {new Date(sale.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </TableCell>
                        <TableCell>{sale.user.name}</TableCell>
                        <TableCell className="text-right">{totalItems}</TableCell>
                        <TableCell className="text-right font-medium text-green-600">
                          ${Number(sale.total).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}

