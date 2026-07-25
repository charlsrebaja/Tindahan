"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Upload, X, ImageIcon, Package } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { productSchema, type ProductFormValues } from "@/lib/validations/product"
import { uploadProductImage } from "./actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ProductFormProps {
  initialData?: any;
  categories: { id: string, name: string }[];
  suppliers: { id: string, name: string }[];
  onSubmit: (data: ProductFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ProductForm({ initialData, categories, suppliers, onSubmit, onSuccess, onCancel }: ProductFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()
  const [isUploading, setIsUploading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      sku: initialData?.sku || "",
      name: initialData?.name || "",
      barcode: initialData?.barcode || "",
      categoryId: initialData?.categoryId || "",
      supplierId: initialData?.supplierId || "",
      costPrice: initialData?.costPrice ? Number(initialData.costPrice) : 0,
      sellingPrice: initialData?.sellingPrice ? Number(initialData.sellingPrice) : 0,
      reorderLevel: initialData?.reorderLevel || 10,
      image: initialData?.image || null,
    },
  })

  const currentImage = form.watch("image")

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", file)

    const res = await uploadProductImage(formData)
    setIsUploading(false)

    if (res.success && res.imageUrl) {
      form.setValue("image", res.imageUrl, { shouldDirty: true })
      toast.success("Image uploaded successfully!")
    } else {
      toast.error("Upload failed", { description: res.error || "Could not upload image" })
    }
  }

  const processForm = form.handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        toast.success("Success", { description: initialData ? "Product updated successfully!" : "Product created successfully!" })
        if (onSuccess) {
          onSuccess()
        } else {
          router.push("/products")
        }
      } else {
        const errorMsg = result.error || "Something went wrong."
        setError(errorMsg)
        toast.error("Error", { description: errorMsg })
      }
    })
  })

  return (
    <Form {...form}>
      <form onSubmit={processForm} className="space-y-6 max-w-3xl">
        {error && (
          <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Image Upload Field */}
          <div className="md:col-span-2 space-y-2">
            <FormLabel>Product Image</FormLabel>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 rounded-xl border border-border bg-muted/30 overflow-hidden flex items-center justify-center shrink-0 group">
                {currentImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentImage}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => form.setValue("image", null, { shouldDirty: true })}
                      className="absolute top-1 right-1 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-white text-muted-foreground transition-colors shadow-sm cursor-pointer"
                      title="Remove image"
                      disabled={isPending || isUploading}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground/60">
                    <ImageIcon className="h-8 w-8 stroke-[1.5]" />
                    <span className="text-[10px] mt-1">No image</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleImageFileChange}
                  disabled={isPending || isUploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending || isUploading}
                  className="w-fit cursor-pointer"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      {currentImage ? "Change Image" : "Upload Image"}
                    </>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WEBP or GIF up to 5MB.
                </p>
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SKU (Stock Keeping Unit) *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. BEV-001" disabled={isPending} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="barcode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Barcode</FormLabel>
                <FormControl>
                  <Input placeholder="Scan or type barcode" disabled={isPending} {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Product Name *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Coca Cola 1L" disabled={isPending} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select 
                  disabled={isPending} 
                  value={field.value || null} 
                  onValueChange={field.onChange}
                  items={categories.map(c => ({ value: c.id, label: c.name }))}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="supplierId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Supplier</FormLabel>
                <Select 
                  disabled={isPending} 
                  value={field.value || null} 
                  onValueChange={field.onChange}
                  items={suppliers.map(s => ({ value: s.id, label: s.name }))}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a supplier (Optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="costPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cost Price *</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" disabled={isPending} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sellingPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Selling Price *</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" disabled={isPending} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="reorderLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reorder Level *</FormLabel>
                <FormControl>
                  <Input type="number" disabled={isPending} {...field} />
                </FormControl>
                <FormMessage />
                <p className="text-[0.8rem] text-muted-foreground">Alert when stock falls below this quantity.</p>
              </FormItem>
            )}
          />
        </div>

        <div className="pt-6 flex justify-end space-x-4">
          <Button variant="outline" type="button" onClick={() => onCancel ? onCancel() : router.push("/products")} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
