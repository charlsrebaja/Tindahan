"use client"

import * as React from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SupplierForm } from "./supplier-form"
import { createSupplier, updateSupplier, deleteSupplier } from "./actions"

interface SupplierActionDialogProps {
  mode: "create" | "edit"
  supplier?: any
  trigger?: React.ReactNode
}

export function SupplierActionDialog({ mode, supplier, trigger }: SupplierActionDialogProps) {
  const [open, setOpen] = React.useState(false)

  const handleSubmit = async (data: any) => {
    if (mode === "create") {
      return await createSupplier(data)
    } else {
      return await updateSupplier(supplier.id, data)
    }
  }

  const handleSuccess = () => {
    setOpen(false)
  }

  const defaultTrigger = mode === "create" ? (
    <Button><Plus className="mr-2 h-4 w-4" /> Add Supplier</Button>
  ) : (
    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4 text-muted-foreground" /></Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create Supplier" : "Edit Supplier"}
          </DialogTitle>
        </DialogHeader>
        <SupplierForm
          initialData={supplier}
          onSubmit={handleSubmit}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}

export function DeleteSupplierDialog({ supplier }: { supplier: any }) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteSupplier(supplier.id)
      if (result?.error) {
        toast.error("Error", { description: result.error })
      } else {
        toast.success("Success", { description: "Supplier deleted successfully!" })
        setOpen(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button>
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Delete Supplier</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p>Are you sure you want to delete the supplier <strong>{supplier.name}</strong>?</p>
          <p className="text-sm text-muted-foreground mt-2">This action cannot be undone.</p>
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Cancel</Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
