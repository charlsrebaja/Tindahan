"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { productSchema, type ProductFormValues } from "@/lib/validations/product"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ProductFormProps {
  initialData?: any;
  categories: { id: string, name: string }[];
  suppliers: { id: string, name: string }[];
  onSubmit: (data: ProductFormValues) => Promise<{ success: boolean; error?: string }>;
}

export function ProductForm({ initialData, categories, suppliers, onSubmit }: ProductFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      sku: initialData?.sku || "",
      name: initialData?.name || "",
      description: initialData?.description || "",
      barcode: initialData?.barcode || "",
      categoryId: initialData?.categoryId || "",
      supplierId: initialData?.supplierId || "",
      costPrice: initialData?.costPrice ? Number(initialData.costPrice) : 0,
      sellingPrice: initialData?.sellingPrice ? Number(initialData.sellingPrice) : 0,
      reorderLevel: initialData?.reorderLevel || 10,
    },
  })

  const processForm = handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        router.push("/products")
      } else {
        setError(result.error || "Something went wrong.")
      }
    })
  })

  return (
    <form onSubmit={processForm} className="space-y-6 max-w-3xl">
      {error && (
        <div className="p-3 text-sm bg-red-100 text-red-900 border border-red-200 rounded-md">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU (Stock Keeping Unit) *</Label>
          <Input 
            id="sku" 
            placeholder="e.g. BEV-001" 
            {...register("sku")} 
            disabled={isPending}
          />
          {errors.sku && <p className="text-sm text-red-500">{errors.sku.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="barcode">Barcode</Label>
          <Input 
            id="barcode" 
            placeholder="Scan or type barcode" 
            {...register("barcode")} 
            disabled={isPending}
          />
          {errors.barcode && <p className="text-sm text-red-500">{errors.barcode.message}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Product Name *</Label>
          <Input 
            id="name" 
            placeholder="e.g. Coca Cola 1L" 
            {...register("name")} 
            disabled={isPending}
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Input 
            id="description" 
            placeholder="Optional details..." 
            {...register("description")} 
            disabled={isPending}
          />
          {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="categoryId">Category *</Label>
          <select
            id="categoryId"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("categoryId")}
            disabled={isPending}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="supplierId">Supplier</Label>
          <select
            id="supplierId"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("supplierId")}
            disabled={isPending}
          >
            <option value="">Select a supplier (Optional)</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {errors.supplierId && <p className="text-sm text-red-500">{errors.supplierId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="costPrice">Cost Price *</Label>
          <Input 
            id="costPrice" 
            type="number"
            step="0.01"
            {...register("costPrice")} 
            disabled={isPending}
          />
          {errors.costPrice && <p className="text-sm text-red-500">{errors.costPrice.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="sellingPrice">Selling Price *</Label>
          <Input 
            id="sellingPrice" 
            type="number"
            step="0.01"
            {...register("sellingPrice")} 
            disabled={isPending}
          />
          {errors.sellingPrice && <p className="text-sm text-red-500">{errors.sellingPrice.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="reorderLevel">Reorder Level *</Label>
          <Input 
            id="reorderLevel" 
            type="number"
            {...register("reorderLevel")} 
            disabled={isPending}
          />
          <p className="text-[0.8rem] text-muted-foreground">Alert when stock falls below this quantity.</p>
          {errors.reorderLevel && <p className="text-sm text-red-500">{errors.reorderLevel.message}</p>}
        </div>
      </div>

      <div className="pt-6 flex justify-end space-x-4">
        <Button variant="outline" type="button" onClick={() => router.push("/products")} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  )
}
