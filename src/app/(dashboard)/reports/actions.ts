"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function getSalesReports(startDateStr: string, endDateStr: string) {
  try {
    const session = await auth()
    if (!session) return { error: "Unauthorized" }

    const isAdmin = session.user.role === "ADMIN"
    
    const startDate = new Date(startDateStr)
    startDate.setHours(0, 0, 0, 0)
    
    const endDate = new Date(endDateStr)
    endDate.setHours(23, 59, 59, 999)

    const sales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        }
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                image: true,
                costPrice: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: "asc" }
    })

    // 1. Aggregation by Day
    const salesByDayMap = new Map<string, { revenue: number, profit: number }>()
    
    // 2. Aggregation by Product
    const salesByProductMap = new Map<string, { name: string, sku: string, image: string | null, unitsSold: number, revenue: number, profit: number }>()

    for (const sale of sales) {
      const dateKey = sale.createdAt.toISOString().split('T')[0] // YYYY-MM-DD
      
      let dayData = salesByDayMap.get(dateKey) || { revenue: 0, profit: 0 }
      
      dayData.revenue += Number(sale.total)
      
      for (const item of sale.items) {
        const itemRevenue = Number(item.unitPrice) * item.quantity
        const itemCost = Number(item.product.costPrice) * item.quantity
        const itemProfit = itemRevenue - itemCost

        dayData.profit += itemProfit

        let prodData = salesByProductMap.get(item.product.id) || { 
          name: item.product.name, 
          sku: item.product.sku, 
          image: item.product.image || null,
          unitsSold: 0, 
          revenue: 0, 
          profit: 0 
        }

        prodData.unitsSold += item.quantity
        prodData.revenue += itemRevenue
        prodData.profit += itemProfit
        
        salesByProductMap.set(item.product.id, prodData)
      }

      salesByDayMap.set(dateKey, dayData)
    }

    const salesByDay = Array.from(salesByDayMap.entries()).map(([date, data]) => ({
      date,
      revenue: data.revenue,
      // Strip profit for STAFF
      profit: isAdmin ? data.profit : null
    }))

    const salesByProduct = Array.from(salesByProductMap.values()).map(data => ({
      name: data.name,
      sku: data.sku,
      image: data.image,
      unitsSold: data.unitsSold,
      revenue: data.revenue,
      // Strip profit for STAFF
      profit: isAdmin ? data.profit : null
    })).sort((a, b) => b.revenue - a.revenue) // Sort by highest revenue

    return {
      success: true,
      isAdmin,
      data: {
        salesByDay,
        salesByProduct
      }
    }
  } catch (error: any) {
    console.error("Report generation failed", error)
    return { error: "Failed to generate report" }
  }
}

