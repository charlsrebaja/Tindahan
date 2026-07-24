import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ProductForm } from "../../product-form"
import { updateProduct } from "../../actions"

export const metadata: Metadata = {
  title: "Edit Product",
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/products")
  }

  const { id } = await params;

  const [product, categories, suppliers] = await Promise.all([
    prisma.product.findUnique({ where: { id: id } }),
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])

  if (!product) {
    notFound()
  }

  // Bind the id to the server action so the client form only passes data
  const updateWithId = updateProduct.bind(null, product.id)

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Product</h1>
        <p className="text-muted-foreground mt-1">Update details for {product.name}</p>
      </div>
      
      <div className="rounded-md border bg-card p-6">
        <ProductForm 
          initialData={product}
          categories={categories} 
          suppliers={suppliers} 
          onSubmit={updateWithId} 
        />
      </div>
    </div>
  )
}
