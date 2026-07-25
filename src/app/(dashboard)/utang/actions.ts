"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { utangSchema, type UtangFormValues } from "@/lib/validations/utang"

async function requireAuth() {
  const session = await auth()
  if (!session) {
    throw new Error("Unauthorized access.")
  }
  return session
}

function calculateStatus(amount: number, paidAmount: number) {
  if (paidAmount >= amount) return "PAID"
  if (paidAmount > 0) return "PARTIAL"
  return "UNPAID"
}

export async function createUtang(data: UtangFormValues) {
  try {
    await requireAuth()
    
    const validated = utangSchema.parse(data)
    const status = calculateStatus(validated.amount, validated.paidAmount || 0)

    await prisma.utang.create({
      data: {
        customerName: validated.customerName,
        phone: validated.phone || null,
        amount: validated.amount,
        paidAmount: validated.paidAmount || 0,
        status: status as any,
        notes: validated.notes || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
      },
    })

    revalidatePath("/utang")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to record utang." }
  }
}

export async function updateUtang(id: string, data: UtangFormValues) {
  try {
    await requireAuth()

    const validated = utangSchema.parse(data)
    const status = calculateStatus(validated.amount, validated.paidAmount || 0)

    await prisma.utang.update({
      where: { id },
      data: {
        customerName: validated.customerName,
        phone: validated.phone || null,
        amount: validated.amount,
        paidAmount: validated.paidAmount || 0,
        status: status as any,
        notes: validated.notes || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
      },
    })

    revalidatePath("/utang")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update utang record." }
  }
}

export async function recordPayment(id: string, paymentAmount: number) {
  try {
    await requireAuth()

    if (paymentAmount <= 0) {
      return { success: false, error: "Payment amount must be greater than 0." }
    }

    const current = await prisma.utang.findUnique({
      where: { id },
    })

    if (!current) {
      return { success: false, error: "Utang record not found." }
    }

    const currentPaid = Number(current.paidAmount) || 0
    const totalAmount = Number(current.amount) || 0
    const newPaidAmount = Math.min(totalAmount, currentPaid + paymentAmount)
    const status = calculateStatus(totalAmount, newPaidAmount)

    await prisma.utang.update({
      where: { id },
      data: {
        paidAmount: newPaidAmount,
        status: status as any,
      },
    })

    revalidatePath("/utang")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to record payment." }
  }
}

export async function deleteUtang(id: string) {
  try {
    await requireAuth()

    await prisma.utang.delete({
      where: { id },
    })

    revalidatePath("/utang")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete utang record." }
  }
}
