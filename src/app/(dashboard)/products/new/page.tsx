import { Metadata } from "next"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductForm } from "../product-form"
import { createProduct } from "../actions"

export const metadata: Metadata = {
  title: "New Product",
}

export default async function NewProductPage() {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/products")
  }

  const [categories, suppliers] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Product</h1>
        <p className="text-muted-foreground mt-1">Add a new product to the inventory.</p>
      </div>
      
      <div className="rounded-md border bg-card p-6">
        <ProductForm 
          categories={categories} 
          suppliers={suppliers} 
          onSubmit={createProduct} 
        />
      </div>
    </div>
  )
}

