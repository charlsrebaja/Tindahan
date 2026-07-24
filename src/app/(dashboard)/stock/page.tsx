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
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Stock Movements</h1>
        <StockMovementDialog products={products} />
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date & Time</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>User</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No stock movements found.
                </TableCell>
              </TableRow>
            ) : (
              movements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell className="whitespace-nowrap">
                    {new Date(movement.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="font-medium">
                    {movement.product.name} 
                    <span className="block text-xs text-muted-foreground">{movement.product.sku}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      movement.type === "IN" ? "bg-green-100 text-green-700" :
                      movement.type === "OUT" ? "bg-red-100 text-red-700" :
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {movement.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {movement.type === "OUT" ? "-" : "+"}{movement.quantity}
                  </TableCell>
                  <TableCell>{movement.reason || "—"}</TableCell>
                  <TableCell>{movement.user.name}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

