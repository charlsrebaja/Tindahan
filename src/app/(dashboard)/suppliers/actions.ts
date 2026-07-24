"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { supplierSchema, type SupplierFormValues } from "@/lib/validations/supplier"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.")
  }
}

export async function createSupplier(data: SupplierFormValues) {
  try {
    await requireAdmin()
    
    // Convert empty string email to null for db
    if (data.email === "") data.email = null
    const validated = supplierSchema.parse(data)
    
    await prisma.supplier.create({
      data: validated,
    })
    
    revalidatePath("/suppliers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create supplier" }
  }
}

export async function updateSupplier(id: string, data: SupplierFormValues) {
  try {
    await requireAdmin()
    
    if (data.email === "") data.email = null
    const validated = supplierSchema.parse(data)
    
    await prisma.supplier.update({
      where: { id },
      data: validated,
    })
    
    revalidatePath("/suppliers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update supplier" }
  }
}

export async function deleteSupplier(id: string) {
  try {
    await requireAdmin()
    
    await prisma.supplier.delete({
      where: { id },
    })
    
    revalidatePath("/suppliers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete supplier" }
  }
}

