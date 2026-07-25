import { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { CategoryActionDialog, DeleteCategoryDialog } from "./category-dialog"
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
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Categories",
}

export default async function CategoriesPage() {
  const session = await auth()

  if (!session || session.user.role !== "ADMIN") {
    redirect("/")
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  })

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Categories</h1>
          <p className="text-muted-foreground mt-1">Manage product categories to keep your inventory organized.</p>
        </div>
        <div className="shrink-0">
          <CategoryActionDialog mode="create" />
        </div>
      </div>

      <Card className="shadow-sm border-border/50">
        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Category Name</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Products</TableHead>
                <TableHead className="w-[120px] text-right font-semibold whitespace-nowrap px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                    No categories found. Add one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((category) => (
                  <TableRow key={category.id} className="transition-colors hover:bg-muted/50 group">
                    <TableCell className="font-medium text-foreground whitespace-nowrap px-6">{category.name}</TableCell>
                    <TableCell className="whitespace-nowrap px-6">
                      <Badge variant="secondary" className="font-medium">
                        {category._count.products} {category._count.products === 1 ? "product" : "products"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap px-6">
                      <div className="flex justify-end gap-1">
                        <CategoryActionDialog mode="edit" category={category} />
                        <DeleteCategoryDialog category={category} />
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
