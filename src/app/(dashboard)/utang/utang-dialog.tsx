"use client"

import * as React from "react"
import { Plus, Pencil, Trash2, CreditCard, DollarSign } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { UtangForm } from "./utang-form"
import { createUtang, updateUtang, deleteUtang, recordPayment } from "./actions"

interface UtangActionDialogProps {
  mode: "create" | "edit"
  utang?: any
  trigger?: React.ReactNode
}

export function UtangActionDialog({ mode, utang, trigger }: UtangActionDialogProps) {
  const [open, setOpen] = React.useState(false)

  const handleSubmit = async (data: any) => {
    if (mode === "create") {
      return await createUtang(data)
    } else {
      return await updateUtang(utang.id, data)
    }
  }

  const handleSuccess = () => {
    setOpen(false)
  }

  const defaultTrigger = mode === "create" ? (
    <Button><Plus className="mr-2 h-4 w-4" /> Record New Utang</Button>
  ) : (
    <Button variant="ghost" size="icon" title="Edit Record"><Pencil className="h-4 w-4 text-muted-foreground" /></Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      {open && (
        <DialogContent className="w-[95vw] sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Record Customer Credit (Utang)" : "Edit Utang Record"}
            </DialogTitle>
            <DialogDescription>
              {mode === "create" 
                ? "Add a new debt account or customer credit entry."
                : "Update customer info, debt amount, or payment details."}
            </DialogDescription>
          </DialogHeader>
          <UtangForm
            initialData={utang}
            onSubmit={handleSubmit}
            onSuccess={handleSuccess}
          />
        </DialogContent>
      )}
    </Dialog>
  )
}

export function PaymentDialog({ utang }: { utang: any }) {
  const [open, setOpen] = React.useState(false)
  const [amount, setAmount] = React.useState("")
  const [isPending, startTransition] = React.useTransition()

  const remainingBalance = Number(utang.amount) - Number(utang.paidAmount)

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault()
    const payNum = parseFloat(amount)

    if (isNaN(payNum) || payNum <= 0) {
      toast.error("Invalid payment", { description: "Please enter a valid payment amount." })
      return
    }

    startTransition(async () => {
      const result = await recordPayment(utang.id, payNum)
      if (result.success) {
        toast.success("Payment Recorded", { 
          description: `₱${payNum.toFixed(2)} recorded for ${utang.customerName}.` 
        })
        setAmount("")
        setOpen(false)
      } else {
        toast.error("Error", { description: result.error || "Failed to record payment." })
      }
    })
  }

  const setFullPayment = () => {
    setAmount(remainingBalance.toFixed(2))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
          <CreditCard className="h-3.5 w-3.5" />
          <span>Pay</span>
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="w-[95vw] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record payment for <strong>{utang.customerName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePayment} className="space-y-4 py-2">
            <div className="bg-muted/40 p-3 rounded-lg text-sm space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Total Debt:</span>
                <span>₱{Number(utang.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Amount Paid so far:</span>
                <span>₱{Number(utang.paidAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-1 text-foreground">
                <span>Remaining Balance:</span>
                <span className="text-amber-600">₱{remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="payAmount">Payment Amount (₱)</Label>
                <button 
                  type="button" 
                  onClick={setFullPayment}
                  className="text-xs text-primary font-medium hover:underline cursor-pointer"
                >
                  Pay Full (₱{remainingBalance.toFixed(2)})
                </button>
              </div>
              <Input
                id="payAmount"
                type="number"
                step="0.01"
                max={remainingBalance > 0 ? remainingBalance : undefined}
                placeholder="Enter amount paid"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {isPending ? "Recording..." : "Record Payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      )}
    </Dialog>
  )
}

export function DeleteUtangDialog({ utang }: { utang: any }) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteUtang(utang.id)
      if (result?.error) {
        toast.error("Error", { description: result.error })
      } else {
        toast.success("Success", { description: "Utang record deleted successfully!" })
        setOpen(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Delete Record"><Trash2 className="h-4 w-4 text-red-500" /></Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="w-[95vw] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Utang Record</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete credit record for <strong>{utang.customerName}</strong>?</p>
            <p className="text-sm text-muted-foreground mt-2">This action cannot be undone.</p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

