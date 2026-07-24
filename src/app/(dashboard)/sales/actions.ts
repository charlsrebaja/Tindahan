"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CartItem } from "@/lib/store/use-cart-store"

export async function fetchProductBySkuOrBarcode(query: string) {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { sku: { equals: query, mode: 'insensitive' } },
          { barcode: { equals: query, mode: 'insensitive' } }
        ]
      },
      select: {
        id: true,
        sku: true,
        name: true,
        sellingPrice: true,
        quantity: true,
      }
    })
    
    if (!product) return { success: false, error: "Product not found" }
    
    return { 
      success: true, 
      product: {
        ...product,
        sellingPrice: Number(product.sellingPrice)
      }
    }
  } catch (error) {
    return { success: false, error: "Failed to fetch product" }
  }
}

export async function processCheckout(items: CartItem[]) {
  try {
    const session = await auth()
    if (!session || !session.user.id) {
      throw new Error("Unauthorized")
    }

    if (!items || items.length === 0) {
      throw new Error("Cart is empty")
    }

    const total = items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0)

    await prisma.$transaction(async (tx) => {
      // 1. Verify all stock before processing
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.id } })
        if (!product) {
          throw new Error(`Product ${item.name} no longer exists.`)
        }
        if (product.quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantity}`)
        }
      }

      // 2. Create Sale
      const sale = await tx.sale.create({
        data: {
          userId: session.user.id,
          total: total,
          items: {
            create: items.map(item => ({
              productId: item.id,
              quantity: item.quantity,
              unitPrice: item.sellingPrice
            }))
          }
        }
      })

      // 3. Update Inventory & Log Movements
      for (const item of items) {
        await tx.product.update({
          where: { id: item.id },
          data: {
            quantity: {
              decrement: item.quantity
            }
          }
        })

        await tx.stockMovement.create({
          data: {
            productId: item.id,
            type: "OUT",
            quantity: item.quantity,
            reason: `Sale ${sale.id}`,
            userId: session.user.id
          }
        })
      }
    })

    revalidatePath("/products")
    revalidatePath("/stock")
    revalidatePath("/sales/history")
    
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Checkout failed" }
  }
}

