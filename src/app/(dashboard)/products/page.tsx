import { Metadata } from "next"
import Link from "next/link"
import { Plus, Pencil } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DeleteProductDialog } from "./product-actions"
import { ProductHistoryDialog } from "./product-history-dialog"

export const metadata: Metadata = {
  title: "Products",
}

export default async function ProductsPage() {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  const products = await prisma.product.findMany({
    include: {
      category: true,
      supplier: true,
    },
    orderBy: { name: "asc" },
  })

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        {isAdmin && (
          <Button asChild>
            <Link href="/products/new">
              <Plus className="mr-2 h-4 w-4" /> Add Product
            </Link>
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead className="text-right">Cost Price</TableHead>
              <TableHead className="text-right">Selling Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              {isAdmin && <TableHead className="w-[100px] text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isAdmin ? 8 : 7} className="h-24 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-mono text-xs">{product.sku}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category.name}</TableCell>
                  <TableCell>{product.supplier?.name || "—"}</TableCell>
                  <TableCell className="text-right">${Number(product.costPrice).toFixed(2)}</TableCell>
                  <TableCell className="text-right">${Number(product.sellingPrice).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.quantity <= product.reorderLevel 
                        ? "bg-red-100 text-red-700" 
                        : "bg-green-100 text-green-700"
                    }`}>
                      {product.quantity}
                    </span>
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <ProductHistoryDialog product={{ id: product.id, name: product.name }} />
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/products/${product.id}/edit`} title="Edit product">
                            <Pencil className="h-4 w-4 text-muted-foreground" />
                          </Link>
                        </Button>
                        <DeleteProductDialog product={{ id: product.id, name: product.name }} />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

