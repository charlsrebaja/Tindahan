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
        image: true,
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
      // 1. Verify all stock in a single batch query
      const productIds = items.map(item => item.id)
      const products = await tx.product.findMany({
        where: { id: { in: productIds } }
      })

      const productMap = new Map(products.map(p => [p.id, p]))

      for (const item of items) {
        const product = productMap.get(item.id)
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

      // 3. Update Inventory & Log Movements concurrently
      const updatePromises = items.map(item =>
        tx.product.update({
          where: { id: item.id },
          data: {
            quantity: {
              decrement: item.quantity
            }
          }
        })
      )

      const movementPromises = items.map(item =>
        tx.stockMovement.create({
          data: {
            productId: item.id,
            type: "OUT",
            quantity: item.quantity,
            reason: `Sale ${sale.id}`,
            userId: session.user.id
          }
        })
      )

      await Promise.all([...updatePromises, ...movementPromises])
    })


    revalidatePath("/products")
    revalidatePath("/stock")
    revalidatePath("/sales/history")
    
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Checkout failed" }
  }
}

export async function fetchPOSData() {
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        select: {
          id: true,
          sku: true,
          name: true,
          sellingPrice: true,
          quantity: true,
          image: true,
          categoryId: true,
          category: {
            select: {
              id: true,
              name: true,
            }
          }
        },
        orderBy: { name: 'asc' }
      }),
      prisma.category.findMany({
        select: {
          id: true,
          name: true,
        },
        orderBy: { name: 'asc' }
      })
    ])

    return {
      success: true,
      products: products.map(p => ({
        ...p,
        sellingPrice: Number(p.sellingPrice)
      })),
      categories
    }
  } catch (error) {
    return { success: false, error: "Failed to load product catalog", products: [], categories: [] }
  }
}


