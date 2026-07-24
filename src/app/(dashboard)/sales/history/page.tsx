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
import { SaleDetailsDialog } from "./sale-details-dialog"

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

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Sales History</h1>
        <p className="text-muted-foreground mt-1">Review past transactions and receipts.</p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date & Time</TableHead>
              <TableHead>Cashier</TableHead>
              <TableHead className="text-center">Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[100px] text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No sales recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              sales.map((sale) => {
                const totalItems = sale.items.reduce((sum, item) => sum + item.quantity, 0)
                return (
                  <TableRow key={sale.id}>
                    <TableCell className="whitespace-nowrap">
                      {new Date(sale.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>{sale.user.name}</TableCell>
                    <TableCell className="text-center font-medium">{totalItems}</TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      ${Number(sale.total).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <SaleDetailsDialog sale={sale} />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

