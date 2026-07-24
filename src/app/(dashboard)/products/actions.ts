"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { productSchema, type ProductFormValues } from "@/lib/validations/product"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.")
  }
}

export async function createProduct(data: ProductFormValues) {
  try {
    await requireAdmin()
    
    if (data.supplierId === "") data.supplierId = null
    const validated = productSchema.parse(data)
    
    await prisma.product.create({
      data: validated,
    })
    
    revalidatePath("/products")
    return { success: true }
  } catch (error: any) {
    if (error.code === 'P2002') {
      return { success: false, error: "A product with this SKU already exists." }
    }
    return { success: false, error: error.message || "Failed to create product" }
  }
}

export async function updateProduct(id: string, data: ProductFormValues) {
  try {
    await requireAdmin()
    
    if (data.supplierId === "") data.supplierId = null
    const validated = productSchema.parse(data)
    
    await prisma.product.update({
      where: { id },
      data: validated,
    })
    
    revalidatePath("/products")
    revalidatePath(`/products/${id}/edit`)
    return { success: true }
  } catch (error: any) {
    if (error.code === 'P2002') {
      return { success: false, error: "A product with this SKU already exists." }
    }
    return { success: false, error: error.message || "Failed to update product" }
  }
}

export async function deleteProduct(id: string) {
  try {
    await requireAdmin()
    
    await prisma.product.delete({
      where: { id },
    })
    
    revalidatePath("/products")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete product" }
  }
}

