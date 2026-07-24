"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { categorySchema, type CategoryFormValues } from "@/lib/validations/category"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface CategoryFormProps {
  initialData?: any;
  onSubmit: (data: CategoryFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess: () => void;
}

export function CategoryForm({ initialData, onSubmit, onSuccess }: CategoryFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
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
        <Label htmlFor="name">Name</Label>
        <Input 
          id="name" 
          placeholder="e.g. Beverages" 
          {...register("name")} 
          disabled={isPending}
        />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input 
          id="description" 
          placeholder="Optional description..." 
          {...register("description")} 
          disabled={isPending}
        />
        {errors.description && (
          <p className="text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="pt-4 flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  )
}
