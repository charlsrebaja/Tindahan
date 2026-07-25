import { Metadata } from "next"
import { redirect } from "next/navigation"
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
import { Card, CardContent } from "@/components/ui/card"
import { SaleDetailsDialog } from "./sale-details-dialog"
import { formatDate } from "@/lib/date-utils"

export const metadata: Metadata = {
  title: "Sales History",
}

export default async function SalesHistoryPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const sales = await prisma.sale.findMany({
    include: {
      user: {
        select: { name: true }
      },
      items: {
        include: {
          product: {
            select: { name: true, sku: true }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" },
    take: 100 // Limit to recent 100
  })

  const serializedSales = sales.map((sale) => ({
    ...sale,
    total: Number(sale.total),
    items: sale.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
    })),
  }))

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales History</h1>
          <p className="text-muted-foreground mt-1">Review past transactions and receipts.</p>
        </div>
      </div>

      <Card className="shadow-sm border-border/50">
        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Date & Time</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Cashier</TableHead>
                <TableHead className="text-center font-semibold whitespace-nowrap px-6">Items</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Total</TableHead>
                <TableHead className="w-[120px] text-right font-semibold whitespace-nowrap px-6">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serializedSales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No sales recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                serializedSales.map((sale) => {
                  const totalItems = sale.items.reduce((sum, item) => sum + item.quantity, 0)
                  return (
                    <TableRow key={sale.id} className="transition-colors hover:bg-muted/50 group">
                      <TableCell className="whitespace-nowrap text-muted-foreground px-6" suppressHydrationWarning>
                        {formatDate(sale.createdAt, true)}
                      </TableCell>
                      <TableCell className="font-medium text-foreground whitespace-nowrap px-6">{sale.user.name}</TableCell>
                      <TableCell className="text-center font-medium tabular-nums whitespace-nowrap px-6 text-muted-foreground">{totalItems}</TableCell>
                      <TableCell className="text-right font-bold text-emerald-600 tabular-nums whitespace-nowrap px-6">
                        ₱{Number(sale.total).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap px-6">
                        <SaleDetailsDialog sale={sale} />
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
  )
}
