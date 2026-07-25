"use client"

import * as React from "react"
import { Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/date-utils"

interface SaleDetailsDialogProps {
  sale: {
    id: string;
    total: any;
    createdAt: Date;
    user: { name: string };
    items: {
      id: string;
      quantity: number;
      unitPrice: any;
      product: { name: string; sku: string };
    }[];
  };
}

export function SaleDetailsDialog({ sale }: SaleDetailsDialogProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="View Details">
          <Eye className="h-4 w-4 text-blue-500" />
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="max-w-2xl w-[95vw]">
          <DialogHeader>
            <DialogTitle>Sale Details</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 text-sm mb-4 bg-muted/30 p-4 rounded-md border">
            <div>
              <span className="text-muted-foreground block">Transaction ID:</span>
              <span className="font-medium font-mono text-xs">{sale.id}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Date:</span>
              <span className="font-medium" suppressHydrationWarning>{formatDate(sale.createdAt, true)}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Cashier:</span>
              <span className="font-medium">{sale.user.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Total Amount:</span>
              <span className="font-bold text-lg">₱{Number(sale.total).toFixed(2)}</span>
            </div>
          </div>

          <div className="rounded-md border bg-card max-h-[400px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-center">Qty</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sale.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{item.product.sku}</div>
                    </TableCell>
                    <TableCell className="text-right">₱{Number(item.unitPrice).toFixed(2)}</TableCell>
                    <TableCell className="text-center font-medium">{item.quantity}</TableCell>
                    <TableCell className="text-right font-medium">
                      ₱{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

