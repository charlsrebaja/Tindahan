import { Metadata } from "next"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { StockMovementDialog } from "./stock-movement-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Stock Movements",
}

export default async function StockPage() {
  const session = await auth()
  
  if (!session) {
    redirect("/login")
  }

  // Fetch recent stock movements
  const movements = await prisma.stockMovement.findMany({
    include: {
      product: true,
      user: {
        select: { name: true, email: true }
      }
    },
    orderBy: { createdAt: "desc" },
    take: 100 // Limit to recent 100 for now
  })

  // Fetch products for the dialog
  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, quantity: true },
    orderBy: { name: "asc" }
  })

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Stock Movements</h1>
          <p className="text-muted-foreground mt-1">Track all inventory adjustments, receipts, and deductions.</p>
        </div>
        <div className="shrink-0">
          <StockMovementDialog products={products} />
        </div>
      </div>

      <Card className="shadow-sm border-border/50">
        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Date & Time</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Product</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Type</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Quantity</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Reason</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">User</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No stock movements found.
                  </TableCell>
                </TableRow>
              ) : (
                movements.map((movement) => (
                  <TableRow key={movement.id} className="transition-colors hover:bg-muted/50">
                    <TableCell className="whitespace-nowrap text-muted-foreground px-6">
                      {new Date(movement.createdAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </TableCell>
                    <TableCell className="px-6 whitespace-nowrap">
                      <div className="font-medium text-foreground">{movement.product.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{movement.product.sku}</div>
                    </TableCell>
                    <TableCell className="px-6 whitespace-nowrap">
                      <Badge 
                        variant={
                          movement.type === "IN" ? "default" :
                          movement.type === "OUT" ? "destructive" : "secondary"
                        }
                        className={
                          movement.type === "IN" ? "bg-emerald-500 hover:bg-emerald-600" : ""
                        }
                      >
                        {movement.type}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right tabular-nums whitespace-nowrap font-semibold px-6 ${
                      movement.type === "OUT" ? "text-destructive" : movement.type === "IN" ? "text-emerald-600" : "text-foreground"
                    }`}>
                      {movement.type === "OUT" ? "-" : "+"}{movement.quantity}
                    </TableCell>
                    <TableCell className="px-6 text-muted-foreground whitespace-nowrap">{movement.reason || "—"}</TableCell>
                    <TableCell className="px-6 text-foreground whitespace-nowrap">{movement.user.name}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
