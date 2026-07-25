"use client"

import * as React from "react"
import { History, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getRecentMovements } from "../stock/actions"

interface ProductHistoryDialogProps {
  product: { id: string, name: string }
}

export function ProductHistoryDialog({ product }: ProductHistoryDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [movements, setMovements] = React.useState<any[]>([])

  React.useEffect(() => {
    if (open) {
      setLoading(true)
      getRecentMovements(product.id)
        .then(data => setMovements(data))
        .catch(() => setMovements([]))
        .finally(() => setLoading(false))
    }
  }, [open, product.id])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="View stock history">
          <History className="h-4 w-4 text-blue-500" />
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="max-w-2xl w-[95vw]">
          <DialogHeader>
            <DialogTitle>Recent Stock History for {product.name}</DialogTitle>
          </DialogHeader>
          
          <div className="mt-4">
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : movements.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No stock history recorded.</p>
            ) : (
              <div className="rounded-md border bg-card max-h-[400px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead>User</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {movements.map((mov) => (
                      <TableRow key={mov.id}>
                        <TableCell className="whitespace-nowrap" suppressHydrationWarning>
                          {new Date(mov.createdAt).toLocaleString("en-US")}
                        </TableCell>
                        <TableCell>
                          <Badge variant={mov.type === "IN" ? "success" : mov.type === "OUT" ? "destructive" : "warning"}>
                            {mov.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {mov.type === "OUT" ? "-" : "+"}{mov.quantity}
                        </TableCell>
                        <TableCell>{mov.user.name}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  )

}
