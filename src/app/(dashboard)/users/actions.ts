"use server"

import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { createUserSchema, updateUserSchema, type CreateUserFormValues, type UpdateUserFormValues } from "@/lib/validations/user"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user?.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.")
  }
  return session
}

export async function createUser(data: CreateUserFormValues) {
  try {
    await requireAdmin()

    const validated = createUserSchema.parse(data)

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    })

    if (existingUser) {
      return { success: false, error: "A user with this email address already exists." }
    }

    const passwordHash = await bcrypt.hash(validated.password, 10)

    await prisma.user.create({
      data: {
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        passwordHash,
        role: validated.role,
      },
    })

    revalidatePath("/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create user staff" }
  }
}

export async function updateUser(id: string, data: UpdateUserFormValues) {
  try {
    await requireAdmin()

    const validated = updateUserSchema.parse(data)

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    })

    if (existingUser && existingUser.id !== id) {
      return { success: false, error: "Another user with this email address already exists." }
    }

    const updateData: {
      name: string
      email: string
      role: "ADMIN" | "STAFF"
      passwordHash?: string
    } = {
      name: validated.name.trim(),
      email: validated.email.toLowerCase().trim(),
      role: validated.role,
    }

    if (validated.password && validated.password.trim() !== "") {
      updateData.passwordHash = await bcrypt.hash(validated.password, 10)
    }

    await prisma.user.update({
      where: { id },
      data: updateData,
    })

    revalidatePath("/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update user staff" }
  }
}

export async function deleteUser(id: string) {
  try {
    const session = await requireAdmin()

    if (session.user.id === id) {
      return { success: false, error: "You cannot delete your own account." }
    }

    // Check if user has related records (sales or stockMovements)
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: { sales: true, stockMovements: true }
        }
      }
    })

    if (!user) {
      return { success: false, error: "User not found." }
    }

    if (user._count.sales > 0 || user._count.stockMovements > 0) {
      return {
        success: false,
        error: `Cannot delete user because they have recorded ${user._count.sales} sale(s) and ${user._count.stockMovements} stock movement(s).`
      }
    }

    await prisma.user.delete({
      where: { id },
    })

    revalidatePath("/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete user" }
  }
}
