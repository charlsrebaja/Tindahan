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
import { ProductForm } from "./product-form"
import { createProduct, updateProduct, deleteProduct } from "./actions"

interface ProductActionDialogProps {
  mode: "create" | "edit"
  product?: any
  categories: { id: string, name: string }[]
  suppliers: { id: string, name: string }[]
  trigger?: React.ReactNode
}

export function ProductActionDialog({ mode, product, categories, suppliers, trigger }: ProductActionDialogProps) {
  const [open, setOpen] = React.useState(false)

  const handleSubmit = async (data: any) => {
    if (mode === "create") {
      return await createProduct(data)
    } else {
      return await updateProduct(product.id, data)
    }
  }

  const handleSuccess = () => {
    setOpen(false)
  }

  const handleCancel = () => {
    setOpen(false)
  }

  const defaultTrigger = mode === "create" ? (
    <Button><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
  ) : (
    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted" title="Edit product"><Pencil className="h-4 w-4" /></Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen} modal={false}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      {open && (
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Create Product" : "Edit Product"}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            initialData={product}
            categories={categories}
            suppliers={suppliers}
            onSubmit={handleSubmit}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </DialogContent>
      )}
    </Dialog>
  )
}

export function DeleteProductDialog({ product }: { product: { id: string, name: string } }) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteProduct(product.id)
      if (result?.error) {
        toast.error("Error", { description: result.error })
      } else {
        toast.success("Success", { description: "Product deleted successfully!" })
        setOpen(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Delete product"><Trash2 className="h-4 w-4 text-red-500" /></Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="w-[95vw] sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete <strong>{product.name}</strong>?</p>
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

