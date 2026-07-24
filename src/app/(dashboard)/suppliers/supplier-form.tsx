"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { supplierSchema, type SupplierFormValues } from "@/lib/validations/supplier"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SupplierFormProps {
  initialData?: any;
  onSubmit: (data: SupplierFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess: () => void;
}

export function SupplierForm({ initialData, onSubmit, onSuccess }: SupplierFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: initialData?.name || "",
      contactName: initialData?.contactName || "",
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      address: initialData?.address || "",
    },
  })

  const processForm = handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        onSuccess()
      } else {
        setError(result.error || "Something went wrong.")
      }
    })
  })

  return (
    <form onSubmit={processForm} className="space-y-4">
      {error && (
        <div className="p-3 text-sm bg-red-100 text-red-900 border border-red-200 rounded-md">
          {error}
        </div>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="name">Company Name *</Label>
        <Input 
          id="name" 
          placeholder="e.g. Acme Corp" 
          {...register("name")} 
          disabled={isPending}
        />
        {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contactName">Contact Name</Label>
          <Input 
            id="contactName" 
            placeholder="e.g. John Doe" 
            {...register("contactName")} 
            disabled={isPending}
          />
          {errors.contactName && <p className="text-sm text-red-500">{errors.contactName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input 
            id="phone" 
            placeholder="+1 234 567 890" 
            {...register("phone")} 
            disabled={isPending}
          />
          {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input 
          id="email" 
          type="email"
          placeholder="contact@acme.com" 
          {...register("email")} 
          disabled={isPending}
        />
        {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input 
          id="address" 
          placeholder="123 Main St, City" 
          {...register("address")} 
          disabled={isPending}
        />
        {errors.address && <p className="text-sm text-red-500">{errors.address.message}</p>}
      </div>

      <div className="pt-4 flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? "Save changes" : "Create supplier"}
        </Button>
      </div>
    </form>
  )
}
