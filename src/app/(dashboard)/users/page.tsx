import { Metadata } from "next"
import { redirect } from "next/navigation"
import { Users, Shield, UserCheck } from "lucide-react"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDate } from "@/lib/date-utils"
import { UserActionDialog, DeleteUserDialog } from "./user-dialog"

export const metadata: Metadata = {
  title: "Users",
}

export default async function UsersPage() {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"
  const currentUserId = session?.user?.id

  if (!isAdmin) {
    redirect("/dashboard")
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  })

  const adminCount = users.filter((u) => u.role === "ADMIN").length
  const staffCount = users.filter((u) => u.role === "STAFF").length

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage system administrators, staff accounts, and access permissions.</p>
        </div>
        <UserActionDialog mode="create" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-sm border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Accounts</p>
              <h3 className="text-2xl font-bold mt-1 text-foreground">{users.length}</h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Administrators</p>
              <h3 className="text-2xl font-bold mt-1 text-purple-600 dark:text-purple-400">{adminCount}</h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Staff Members</p>
              <h3 className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">{staffCount}</h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card className="shadow-sm border-border/60">
        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent border-b">
                <TableHead className="font-semibold whitespace-nowrap px-6">User</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Email</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Role</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Joined Date</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const isSelf = user.id === currentUserId
                  const initials = user.name
                    ? user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .substring(0, 2)
                        .toUpperCase()
                    : "U"

                  return (
                    <TableRow key={user.id} className="transition-colors hover:bg-muted/40 group">
                      <TableCell className="font-medium text-foreground whitespace-nowrap px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-border">
                            {user.image && <AvatarImage src={user.image} alt={user.name} />}
                            <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">{user.name}</span>
                            {isSelf && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                                You
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-3 text-muted-foreground whitespace-nowrap">
                        {user.email}
                      </TableCell>
                      <TableCell className="px-6 py-3 whitespace-nowrap">
                        {user.role === "ADMIN" ? (
                          <Badge className="bg-purple-600 hover:bg-purple-700 text-white font-medium gap-1 px-2.5">
                            <Shield className="h-3 w-3" /> ADMIN
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 font-medium gap-1 px-2.5">
                            <UserCheck className="h-3 w-3" /> STAFF
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-3 text-muted-foreground whitespace-nowrap" suppressHydrationWarning>
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="text-right px-6 py-3 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <UserActionDialog mode="edit" user={user} />
                          <DeleteUserDialog user={user} isCurrentUser={isSelf} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
