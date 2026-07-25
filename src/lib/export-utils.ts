import { formatDate } from "./date-utils"

/**
 * Generates and downloads a CSV file with proper UTF-8 BOM encoding for Excel support.
 */
export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
) {
  const escapeCell = (val: any) => {
    if (val === null || val === undefined) return '""'
    const str = String(val).replace(/"/g, '""')
    return `"${str}"`
  }

  const csvContent =
    "\uFEFF" + // UTF-8 BOM
    [
      headers.map(escapeCell).join(","),
      ...rows.map((row) => row.map(escapeCell).join(","))
    ].join("\r\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export interface SalesReportPDFOptions {
  startDate: string
  endDate: string
  salesByDay: { date: string; revenue: number; profit: number | null }[]
  salesByProduct: { name: string; sku: string; unitsSold: number; revenue: number; profit: number | null }[]
  isAdmin: boolean
}

/**
 * Generates and downloads a PDF Sales Report using jsPDF and jspdf-autotable dynamically.
 */
export async function exportSalesPDF({
  startDate,
  endDate,
  salesByDay,
  salesByProduct,
  isAdmin,
}: SalesReportPDFOptions) {
  const { default: jsPDF } = await import("jspdf")
  const { default: autoTable } = await import("jspdf-autotable")

  const doc = new jsPDF()

  // Header Title
  doc.setFontSize(20)
  doc.setTextColor(30, 41, 59) // Slate-800
  doc.text("Tindahan Store - Sales Report", 14, 20)

  // Subtitle / Date Range
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139) // Slate-500
  doc.text(`Period: ${formatDate(startDate)} to ${formatDate(endDate)} | Generated: ${formatDate(new Date(), true)}`, 14, 27)

  // Calculate totals
  const totalRevenue = salesByDay.reduce((acc, d) => acc + d.revenue, 0)
  const totalProfit = isAdmin ? salesByDay.reduce((acc, d) => acc + (d.profit || 0), 0) : null
  const totalUnits = salesByProduct.reduce((acc, p) => acc + p.unitsSold, 0)

  // Summary Metrics Box
  doc.setFillColor(248, 250, 252) // Slate-50
  doc.roundedRect(14, 32, 182, 22, 2, 2, "F")

  doc.setFontSize(10)
  doc.setTextColor(51, 65, 85)
  doc.text(`Total Revenue: P${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 20, 45)
  if (isAdmin && totalProfit !== null) {
    doc.text(`Total Net Profit: P${totalProfit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 85, 45)
  }
  doc.text(`Total Units Sold: ${totalUnits}`, isAdmin ? 150 : 95, 45)

  let startY = 62

  // 1. Sales Summary by Date Table
  doc.setFontSize(13)
  doc.setTextColor(30, 41, 59)
  doc.text("Sales Summary by Date", 14, startY)

  const dateHeaders = isAdmin ? ["Date", "Revenue", "Profit"] : ["Date", "Revenue"]
  const dateRows = salesByDay.map((d) =>
    isAdmin
      ? [formatDate(d.date), `P${d.revenue.toFixed(2)}`, `P${(d.profit || 0).toFixed(2)}`]
      : [formatDate(d.date), `P${d.revenue.toFixed(2)}`]
  )

  autoTable(doc, {
    startY: startY + 4,
    head: [dateHeaders],
    body: dateRows,
    theme: "striped",
    headStyles: { fillColor: [15, 23, 42] }, // Slate-900
    styles: { fontSize: 9 },
  })

  // @ts-ignore
  let nextY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 14 : startY + 50

  // Check page break if space is tight
  if (nextY > 220) {
    doc.addPage()
    nextY = 20
  }

  // 2. Top Selling Products Table
  doc.setFontSize(13)
  doc.setTextColor(30, 41, 59)
  doc.text("Top Selling Products", 14, nextY)

  const prodHeaders = isAdmin
    ? ["Product Name", "SKU", "Units Sold", "Revenue", "Profit"]
    : ["Product Name", "SKU", "Units Sold", "Revenue"]

  const prodRows = salesByProduct.map((p) =>
    isAdmin
      ? [p.name, p.sku, String(p.unitsSold), `P${p.revenue.toFixed(2)}`, `P${(p.profit || 0).toFixed(2)}`]
      : [p.name, p.sku, String(p.unitsSold), `P${p.revenue.toFixed(2)}`]
  )

  autoTable(doc, {
    startY: nextY + 4,
    head: [prodHeaders],
    body: prodRows,
    theme: "striped",
    headStyles: { fillColor: [15, 23, 42] },
    styles: { fontSize: 9 },
  })

  doc.save(`tindahan-sales-report-${startDate}-to-${endDate}.pdf`)
}

export interface UtangReportPDFOptions {
  records: any[]
  totalOutstanding: number
  totalCollected: number
  activeDebtorsCount: number
}

/**
 * Generates and downloads a PDF Utang Ledger Report using jsPDF and jspdf-autotable dynamically.
 */
export async function exportUtangPDF({
  records,
  totalOutstanding,
  totalCollected,
  activeDebtorsCount,
}: UtangReportPDFOptions) {
  const { default: jsPDF } = await import("jspdf")
  const { default: autoTable } = await import("jspdf-autotable")

  const doc = new jsPDF()

  // Header Title
  doc.setFontSize(20)
  doc.setTextColor(30, 41, 59)
  doc.text("Tindahan Store - Utang Ledger Report", 14, 20)

  // Subtitle
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(`Generated: ${formatDate(new Date(), true)}`, 14, 27)

  // Summary Box
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(14, 32, 182, 22, 2, 2, "F")

  doc.setFontSize(10)
  doc.setTextColor(51, 65, 85)
  doc.text(`Total Outstanding: P${totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 20, 45)
  doc.text(`Total Collected: P${totalCollected.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 90, 45)
  doc.text(`Active Debtors: ${activeDebtorsCount}`, 155, 45)

  // Table
  const headers = ["Customer", "Phone", "Notes / Items", "Total Debt", "Paid", "Remaining", "Status", "Due Date"]
  const rows = records.map((r) => {
    const total = Number(r.amount)
    const paid = Number(r.paidAmount)
    const remaining = Math.max(0, total - paid)
    const dueDateStr = formatDate(r.dueDate)

    return [
      r.customerName,
      r.phone || "—",
      r.notes || "—",
      `P${total.toFixed(2)}`,
      `P${paid.toFixed(2)}`,
      `P${remaining.toFixed(2)}`,
      r.status,
      dueDateStr,
    ]
  })

  autoTable(doc, {
    startY: 62,
    head: [headers],
    body: rows,
    theme: "striped",
    headStyles: { fillColor: [15, 23, 42] },
    styles: { fontSize: 8 },
  })

  doc.save(`tindahan-utang-ledger-${new Date().toISOString().split("T")[0]}.pdf`)
}

