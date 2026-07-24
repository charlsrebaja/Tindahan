import { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { SupplierActionDialog, DeleteSupplierDialog } from "./supplier-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Suppliers",
}

export default async function SuppliersPage() {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/")
  }

  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
  })

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Suppliers</h1>
          <p className="text-muted-foreground mt-1">Manage your suppliers and their contact information.</p>
        </div>
        <div className="shrink-0">
          <SupplierActionDialog mode="create" />
        </div>
      </div>

      <Card className="shadow-sm border-border/50">
        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Name</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Contact</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Email</TableHead>
                <TableHead className="w-[120px] text-right font-semibold whitespace-nowrap px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No suppliers found. Add one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                suppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="transition-colors hover:bg-muted/50 group">
                    <TableCell className="font-medium text-foreground whitespace-nowrap px-6">{supplier.name}</TableCell>
                    <TableCell className="px-6 text-muted-foreground whitespace-nowrap">
                      <div className="flex flex-col">
                        <span>{supplier.contactName || "—"}</span>
                        {supplier.phone && <span className="text-xs">{supplier.phone}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 text-muted-foreground whitespace-nowrap">{supplier.email || "—"}</TableCell>
                    <TableCell className="text-right px-6 whitespace-nowrap">
                      <div className="flex justify-end gap-1">
                        <SupplierActionDialog mode="edit" supplier={supplier} />
                        <DeleteSupplierDialog supplier={supplier} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
