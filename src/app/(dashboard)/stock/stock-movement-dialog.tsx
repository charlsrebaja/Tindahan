"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { StockMovementForm } from "./stock-movement-form"
import { recordStockMovement } from "./actions"

interface StockMovementDialogProps {
  products: { id: string, name: string, sku: string, quantity: number }[];
  preselectedProductId?: string;
  trigger?: React.ReactNode;
}

export function StockMovementDialog({ products, preselectedProductId, trigger }: StockMovementDialogProps) {
  const [open, setOpen] = React.useState(false)

  const handleSuccess = () => {
    setOpen(false)
  }

  const defaultTrigger = (
    <Button><Plus className="mr-2 h-4 w-4" /> Record Movement</Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Record Stock Movement</DialogTitle>
        </DialogHeader>
        <StockMovementForm
          products={products}
          preselectedProductId={preselectedProductId}
          onSubmit={recordStockMovement}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}
