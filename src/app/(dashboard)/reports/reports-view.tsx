"use client"

import * as React from "react"
import { Loader2, Search, Download, FileSpreadsheet, FileText, ChevronDown, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getSalesReports } from "./actions"
import { exportToCSV, exportSalesPDF } from "@/lib/export-utils"
import { formatDate } from "@/lib/date-utils"
import { SalesTrendChart } from "./sales-trend-chart"



export function ReportsView() {
  // Default to current month
  const today = new Date()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
  
  const [startDate, setStartDate] = React.useState(firstDay.toISOString().split('T')[0])
  const [endDate, setEndDate] = React.useState(today.toISOString().split('T')[0])
  
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  
  const [isAdmin, setIsAdmin] = React.useState(false)
  const [salesByDay, setSalesByDay] = React.useState<any[]>([])
  const [salesByProduct, setSalesByProduct] = React.useState<any[]>([])

  const fetchReports = async () => {
    setIsLoading(true)
    setError(null)
    
    const res = await getSalesReports(startDate, endDate)
    if (res.error) {
      setError(res.error)
    } else if (res.success && res.data) {
      setIsAdmin(!!res.isAdmin)
      setSalesByDay(res.data.salesByDay)
      setSalesByProduct(res.data.salesByProduct)
    }
    
    setIsLoading(false)
  }

  // Fetch on initial mount
  React.useEffect(() => {
    fetchReports()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchReports()
  }

  const handleExportDateCSV = () => {
    const headers = isAdmin ? ["Date", "Revenue (PHP)", "Profit (PHP)"] : ["Date", "Revenue (PHP)"]
    const rows = salesByDay.map((d) => 
      isAdmin ? [formatDate(d.date), d.revenue.toFixed(2), (d.profit || 0).toFixed(2)] : [formatDate(d.date), d.revenue.toFixed(2)]
    )
    exportToCSV(`sales-by-date-${startDate}-to-${endDate}`, headers, rows)
  }

  const handleExportProductCSV = () => {
    const headers = isAdmin 
      ? ["Product Name", "SKU", "Units Sold", "Revenue (PHP)", "Profit (PHP)"] 
      : ["Product Name", "SKU", "Units Sold", "Revenue (PHP)"]
    const rows = salesByProduct.map((p) => 
      isAdmin 
        ? [p.name, p.sku, p.unitsSold, p.revenue.toFixed(2), (p.profit || 0).toFixed(2)] 
        : [p.name, p.sku, p.unitsSold, p.revenue.toFixed(2)]
    )
    exportToCSV(`top-products-${startDate}-to-${endDate}`, headers, rows)
  }

  const handleExportPDF = () => {
    exportSalesPDF({
      startDate,
      endDate,
      salesByDay,
      salesByProduct,
      isAdmin,
    })
  }

  const hasData = salesByDay.length > 0 || salesByProduct.length > 0

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="rounded-md border bg-card p-6">
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label htmlFor="start">Start Date</Label>
            <Input 
              id="start" 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)} 
              disabled={isLoading}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end">End Date</Label>
            <Input 
              id="end" 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)} 
              disabled={isLoading}
              required
            />
          </div>
          <Button type="submit" disabled={isLoading} className="cursor-pointer">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Generate Report
          </Button>
          
          {/* Functional Export Dropdown */}
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" className="cursor-pointer" disabled={isLoading || !hasData}>
                    <Download className="mr-2 h-4 w-4 text-primary" /> Export Report <ChevronDown className="ml-2 h-3.5 w-3.5 opacity-60" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Export Formats</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4 text-red-500" />
                  <span>Export PDF Report</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportDateCSV} className="cursor-pointer">
                  <FileSpreadsheet className="mr-2 h-4 w-4 text-emerald-600" />
                  <span>Export Sales by Date (CSV)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportProductCSV} className="cursor-pointer">
                  <FileSpreadsheet className="mr-2 h-4 w-4 text-emerald-600" />
                  <span>Export Top Products (CSV)</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </form>
        {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
      </div>

      {/* Sales Trend Bar Graph */}
      <SalesTrendChart data={salesByDay} isAdmin={isAdmin} isLoading={isLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sales by Day */}
        <div className="rounded-md border bg-card flex flex-col min-h-[400px]">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold">Sales by Date</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs cursor-pointer text-muted-foreground hover:text-foreground"
              disabled={isLoading || salesByDay.length === 0}
              onClick={handleExportDateCSV}
            >
              <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5 text-emerald-600" /> CSV
            </Button>
          </div>
          <div className="flex-1 p-0 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Date</TableHead>
                  <TableHead className="text-right whitespace-nowrap">Revenue</TableHead>
                  {isAdmin && <TableHead className="text-right text-green-700 whitespace-nowrap">Profit</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 3 : 2} className="h-48 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : salesByDay.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 3 : 2} className="h-48 text-center text-muted-foreground">
                      No data found for this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  salesByDay.map((day) => (
                    <TableRow key={day.date}>
                      <TableCell className="font-medium whitespace-nowrap">{formatDate(day.date)}</TableCell>
                      <TableCell className="text-right font-mono whitespace-nowrap">₱{day.revenue.toFixed(2)}</TableCell>
                      {isAdmin && (
                        <TableCell className="text-right font-mono text-green-700 whitespace-nowrap">
                          ₱{day.profit?.toFixed(2)}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Sales by Product */}
        <div className="rounded-md border bg-card flex flex-col min-h-[400px]">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold">Top Products</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs cursor-pointer text-muted-foreground hover:text-foreground"
              disabled={isLoading || salesByProduct.length === 0}
              onClick={handleExportProductCSV}
            >
              <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5 text-emerald-600" /> CSV
            </Button>
          </div>
          <div className="flex-1 p-0 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Product</TableHead>
                  <TableHead className="text-center whitespace-nowrap">Units Sold</TableHead>
                  <TableHead className="text-right whitespace-nowrap">Revenue</TableHead>
                  {isAdmin && <TableHead className="text-right text-green-700 whitespace-nowrap">Profit</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 4 : 3} className="h-48 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : salesByProduct.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 4 : 3} className="h-48 text-center text-muted-foreground">
                      No data found for this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  salesByProduct.map((prod) => (
                    <TableRow key={prod.sku}>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
                            {prod.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-4 w-4 text-muted-foreground/60" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-foreground">{prod.name}</div>
                            <div className="text-xs text-muted-foreground font-mono">{prod.sku}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-medium whitespace-nowrap">{prod.unitsSold}</TableCell>
                      <TableCell className="text-right font-mono whitespace-nowrap">₱{prod.revenue.toFixed(2)}</TableCell>
                      {isAdmin && (
                        <TableCell className="text-right font-mono text-green-700 whitespace-nowrap">
                          ₱{prod.profit?.toFixed(2)}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

      </div>
    </div>
  )
}
