"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Eye, EyeOff, Shield, UserCheck } from "lucide-react"
import { toast } from "sonner"
import { createUserSchema, updateUserSchema, type CreateUserFormValues, type UpdateUserFormValues } from "@/lib/validations/user"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface UserFormProps {
  initialData?: {
    id: string
    name: string
    email: string
    role: "ADMIN" | "STAFF"
  } | null
  onSubmit: (data: any) => Promise<{ success: boolean; error?: string }>
  onSuccess: () => void
}

export function UserForm({ initialData, onSubmit, onSuccess }: UserFormProps) {
  const [isPending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [showPassword, setShowPassword] = React.useState(false)

  const isEdit = Boolean(initialData)

  const form = useForm<any>({
    resolver: zodResolver(isEdit ? updateUserSchema : createUserSchema),
    defaultValues: {
      name: initialData?.name || "",
      email: initialData?.email || "",
      password: "",
      role: initialData?.role || "STAFF",
    },
  })

  const processForm = form.handleSubmit((data) => {
    setError(null)
    startTransition(async () => {
      const result = await onSubmit(data)
      if (result.success) {
        toast.success("Success", {
          description: isEdit ? "User updated successfully!" : "User staff account created successfully!",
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
      <form onSubmit={processForm} className="space-y-4 pt-2">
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
              <FormLabel>Full Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Maria Santos" disabled={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address *</FormLabel>
              <FormControl>
                <Input type="email" placeholder="staff@tindahan.com" disabled={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{isEdit ? "Password (Optional)" : "Password *"}</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder={isEdit ? "•••••••• (Leave blank to keep unchanged)" : "Minimum 6 characters"}
                    disabled={isPending}
                    {...field}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormControl>
              {isEdit && (
                <FormDescription>Leave empty if you don&apos;t want to change the password.</FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role *</FormLabel>
              <Select disabled={isPending} value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select user role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="STAFF">
                    <div className="flex items-center gap-2 py-0.5">
                      <UserCheck className="h-4 w-4 text-blue-500 shrink-0" />
                      <div>
                        <div className="font-medium">Staff</div>
                        <div className="text-xs text-muted-foreground">Standard access (POS, Stock, Sales)</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="ADMIN">
                    <div className="flex items-center gap-2 py-0.5">
                      <Shield className="h-4 w-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="font-medium">Admin</div>
                        <div className="text-xs text-muted-foreground">Full system access and user management</div>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="pt-4 flex justify-end gap-2">
          <Button type="submit" disabled={isPending} className="cursor-pointer">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Create Account"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
