"use server"

import { revalidatePath } from "next/cache"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { productSchema, type ProductFormValues } from "@/lib/validations/product"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.")
  }
}

export async function uploadProductImage(formData: FormData) {
  try {
    await requireAdmin()
    const file = formData.get("file") as File | null
    if (!file || file.size === 0) {
      return { success: false, error: "No image file provided" }
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return { success: false, error: "Invalid file type. Only JPG, PNG, WEBP, and GIF are allowed." }
    }

    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: "File size exceeds 5MB limit." }
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products")
    await mkdir(uploadDir, { recursive: true })

    const fileExt = file.name.split(".").pop() || "png"
    const filename = `product-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`
    const filePath = path.join(uploadDir, filename)

    await writeFile(filePath, buffer)
    const imageUrl = `/uploads/products/${filename}`

    return { success: true, imageUrl }
  } catch (error: any) {
    console.error("Failed to upload product image:", error)
    return { success: false, error: error.message || "Failed to upload image" }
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

