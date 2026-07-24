"use client"

import * as React from "react"
import { Loader2, Search, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getSalesReports } from "./actions"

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
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Generate Report
          </Button>
          
          {/* Decorative download button to simulate exporting */}
          <Button type="button" variant="outline" className="ml-auto" disabled={isLoading || salesByDay.length === 0}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </form>
        {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sales by Day */}
        <div className="rounded-md border bg-card flex flex-col min-h-[400px]">
          <div className="p-4 border-b">
            <h2 className="text-lg font-bold">Sales by Date</h2>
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
                      <TableCell className="font-medium whitespace-nowrap">{day.date}</TableCell>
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
          <div className="p-4 border-b">
            <h2 className="text-lg font-bold">Top Products</h2>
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
                        <div className="font-medium">{prod.name}</div>
                        <div className="text-xs text-muted-foreground">{prod.sku}</div>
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
