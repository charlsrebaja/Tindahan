"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { categorySchema, type CategoryFormValues } from "@/lib/validations/category"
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

interface CategoryFormProps {
  initialData?: any;
  onSubmit: (data: CategoryFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess: () => void;
}

export function CategoryForm({ initialData, onSubmit, onSuccess }: CategoryFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name || "",
    },
  })

  const processForm = form.handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        toast.success("Success", { description: initialData ? "Category updated successfully!" : "Category created successfully!" })
        onSuccess()
      } else {
        const errorMsg = result.error || "Something went wrong."
        setError(errorMsg)
        toast.error("Error", { description: errorMsg })
      }
    })
  })

  return (
    <Form {...form}>
      <form onSubmit={processForm} className="space-y-4">
        {error && (
          <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md">
            {error}
          </div>
        )}
        
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Beverages" disabled={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />



        <div className="pt-4 flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Save changes" : "Create category"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
