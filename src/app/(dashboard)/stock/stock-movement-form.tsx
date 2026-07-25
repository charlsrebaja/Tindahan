"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, OctagonXIcon } from "lucide-react"
import { toast } from "sonner"
import { stockMovementSchema, type StockMovementFormValues } from "@/lib/validations/stock"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { StockMovementType } from "@prisma/client"

interface StockMovementFormProps {
  products: { id: string, name: string, sku: string, quantity: number }[];
  preselectedProductId?: string;
  onSubmit: (data: StockMovementFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess: () => void;
}

export function StockMovementForm({ products, preselectedProductId, onSubmit, onSuccess }: StockMovementFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<StockMovementFormValues>({
    resolver: zodResolver(stockMovementSchema),
    defaultValues: {
      productId: preselectedProductId || "",
      type: "IN",
      quantity: 1,
      reason: "",
    },
  })

  const type = watch("type")
  const productId = watch("productId")
  const selectedProduct = products.find(p => p.id === productId)

  const processForm = handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        toast.success("Success", { description: "Stock movement recorded successfully!" })
        onSuccess()
      } else {
        const errorMsg = result.error || "Something went wrong."
        setError(errorMsg)
        toast.error("Error", { description: errorMsg })
      }
    })
  })

  return (
    <form onSubmit={processForm} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <OctagonXIcon className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="productId">Product *</Label>
        <select
          id="productId"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          {...register("productId")}
          disabled={isPending || !!preselectedProductId}
        >
          <option value="">Select a product...</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.sku})
            </option>
          ))}
        </select>
        {selectedProduct && (
          <p className="text-xs text-muted-foreground mt-1">Current Stock: {selectedProduct.quantity}</p>
        )}
        {errors.productId && <p className="text-sm text-red-500">{errors.productId.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Movement Type *</Label>
        <select
          id="type"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          {...register("type")}
          disabled={isPending}
        >
          <option value="IN">IN (Add Stock)</option>
          <option value="OUT">OUT (Remove Stock)</option>
          <option value="ADJUSTMENT">ADJUSTMENT (Correction/Add)</option>
        </select>
        {errors.type && <p className="text-sm text-red-500">{errors.type.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity *</Label>
        <Input 
          id="quantity" 
          type="number"
          min="1"
          {...register("quantity")} 
          disabled={isPending}
        />
        {errors.quantity && <p className="text-sm text-red-500">{errors.quantity.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason {(type === "OUT" || type === "ADJUSTMENT") && "*"}</Label>
        <Input 
          id="reason" 
          placeholder={type === "IN" ? "Optional reason" : "Required reason (e.g. damaged, expired)"}
          {...register("reason")} 
          disabled={isPending}
        />
        {errors.reason && <p className="text-sm text-red-500">{errors.reason.message}</p>}
      </div>

      <div className="pt-4 flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Record Movement
        </Button>
      </div>
    </form>
  )
}
