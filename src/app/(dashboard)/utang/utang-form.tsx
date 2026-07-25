"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { utangSchema, type UtangFormValues } from "@/lib/validations/utang"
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

interface UtangFormProps {
  initialData?: any;
  onSubmit: (data: UtangFormValues) => Promise<{ success: boolean; error?: string }>;
  onSuccess: () => void;
}

export function UtangForm({ initialData, onSubmit, onSuccess }: UtangFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const defaultDueDate = initialData?.dueDate 
    ? new Date(initialData.dueDate).toISOString().split("T")[0]
    : ""

  const form = useForm<UtangFormValues>({
    resolver: zodResolver(utangSchema),
    defaultValues: {
      customerName: initialData?.customerName || "",
      phone: initialData?.phone || "",
      amount: initialData?.amount ? Number(initialData.amount) : 0,
      paidAmount: initialData?.paidAmount ? Number(initialData.paidAmount) : 0,
      notes: initialData?.notes || "",
      dueDate: defaultDueDate,
    },
  })

  const processForm = form.handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        toast.success("Success", { 
          description: initialData ? "Utang record updated successfully!" : "Utang record created successfully!" 
        })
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
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer Name <span className="text-destructive">*</span></FormLabel>
              <FormControl>
                <Input placeholder="e.g. Juan Dela Cruz" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone / Contact Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 09171234567" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Debt (₱) <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paidAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount Paid (₱)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Items / Notes</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 2 sacks of rice, 1 C2" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : initialData ? (
              "Update Utang"
            ) : (
              "Record Utang"
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
