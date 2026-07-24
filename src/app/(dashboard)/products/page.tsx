import { Metadata } from "next"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductActionDialog } from "./product-actions"
import { ProductList } from "./product-list"

export const metadata: Metadata = {
  title: "Products",
}

export default async function ProductsPage() {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  const [products, categories, suppliers] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: true,
        supplier: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])

  const serializedProducts = products.map((p) => ({
    ...p,
    costPrice: Number(p.costPrice),
    sellingPrice: Number(p.sellingPrice),
  }))

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Products</h1>
          <p className="text-muted-foreground mt-1">Manage your inventory catalog and product details.</p>
        </div>
        {isAdmin && (
          <div className="shrink-0">
            <ProductActionDialog mode="create" categories={categories} suppliers={suppliers} />
          </div>
        )}
      </div>

      <ProductList 
        initialProducts={serializedProducts} 
        categories={categories} 
        suppliers={suppliers} 
        isAdmin={isAdmin} 
      />
    </div>
  )
}
