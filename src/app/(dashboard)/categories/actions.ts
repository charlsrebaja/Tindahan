"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { categorySchema, type CategoryFormValues } from "@/lib/validations/category"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.")
  }
}

export async function createCategory(data: CategoryFormValues) {
  try {
    await requireAdmin()
    
    const validated = categorySchema.parse(data)
    
    await prisma.category.create({
      data: validated,
    })
    
    revalidatePath("/categories")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create category" }
  }
}

export async function updateCategory(id: string, data: CategoryFormValues) {
  try {
    await requireAdmin()
    
    const validated = categorySchema.parse(data)
    
    await prisma.category.update({
      where: { id },
      data: validated,
    })
    
    revalidatePath("/categories")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update category" }
  }
}

export async function deleteCategory(id: string) {
  try {
    await requireAdmin()
    
    await prisma.category.delete({
      where: { id },
    })
    
    revalidatePath("/categories")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete category" }
  }
}

