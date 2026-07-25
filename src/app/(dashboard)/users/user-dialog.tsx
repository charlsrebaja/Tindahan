"use client"

import * as React from "react"
import { UserPlus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { UserForm } from "./user-form"
import { createUser, updateUser, deleteUser } from "./actions"

interface UserActionDialogProps {
  mode: "create" | "edit"
  user?: {
    id: string
    name: string
    email: string
    role: "ADMIN" | "STAFF"
  }
  trigger?: React.ReactNode
}

export function UserActionDialog({ mode, user, trigger }: UserActionDialogProps) {
  const [open, setOpen] = React.useState(false)

  const handleSubmit = async (data: any) => {
    if (mode === "create") {
      return await createUser(data)
    } else if (user) {
      return await updateUser(user.id, data)
    }
    return { success: false, error: "Invalid user data" }
  }

  const handleSuccess = () => {
    setOpen(false)
  }

  const defaultTrigger = mode === "create" ? (
    <Button className="cursor-pointer shadow-sm">
      <UserPlus className="mr-2 h-4 w-4" /> Add Staff / User
    </Button>
  ) : (
    <Button variant="ghost" size="icon" className="cursor-pointer">
      <Pencil className="h-4 w-4 text-muted-foreground" />
    </Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create User / Staff Account" : "Edit User Account"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a new staff member or administrator to access the Tindahan dashboard."
              : "Update account information and role permissions."}
          </DialogDescription>
        </DialogHeader>
        <UserForm
          initialData={user}
          onSubmit={handleSubmit}
          onSuccess={handleSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}

export function DeleteUserDialog({ user, isCurrentUser }: { user: { id: string; name: string }; isCurrentUser: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteUser(user.id)
      if (result?.error) {
        toast.error("Delete Failed", { description: result.error })
      } else {
        toast.success("Success", { description: "User deleted successfully!" })
        setOpen(false)
      }
    })
  }

  if (isCurrentUser) {
    return (
      <Button variant="ghost" size="icon" disabled className="opacity-40 cursor-not-allowed" title="You cannot delete your logged in account">
        <Trash2 className="h-4 w-4 text-muted-foreground" />
      </Button>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="cursor-pointer">
          <Trash2 className="h-4 w-4 text-red-500 hover:text-red-600" />
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Delete User</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the user account for <strong className="text-foreground">{user.name}</strong>?
          </DialogDescription>
        </DialogHeader>
        <div className="py-2 text-sm text-muted-foreground">
          This action will permanently remove this account. Users with active sales or stock entries cannot be deleted to preserve audit logs.
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending} className="cursor-pointer">
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending} className="cursor-pointer">
            {isPending ? "Deleting..." : "Delete Account"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
