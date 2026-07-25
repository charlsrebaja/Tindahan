"use client"

import * as React from "react"
import { Search, Filter, DollarSign, Users, BookOpen, CheckCircle, Phone, Calendar, FileText, AlertCircle, Download, FileSpreadsheet, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { UtangActionDialog, PaymentDialog, DeleteUtangDialog } from "./utang-dialog"
import { exportToCSV, exportUtangPDF } from "@/lib/export-utils"
import { formatDate } from "@/lib/date-utils"

interface UtangRecord {
  id: string
  customerName: string
  phone: string | null
  amount: any
  paidAmount: any
  status: "UNPAID" | "PARTIAL" | "PAID"
  notes: string | null
  dueDate: Date | string | null
  createdAt: Date | string
}

interface UtangClientProps {
  records: UtangRecord[]
}

export function UtangClient({ records }: UtangClientProps) {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | "UNPAID" | "PARTIAL" | "PAID">("ALL")

  // Statistics calculation
  const totalOutstanding = records
    .filter(r => r.status !== "PAID")
    .reduce((acc, r) => acc + (Number(r.amount) - Number(r.paidAmount)), 0)

  const totalCollected = records.reduce((acc, r) => acc + Number(r.paidAmount), 0)
  const activeDebtorsCount = records.filter(r => r.status !== "PAID").length
  const totalRecordsCount = records.length

  // Filtered records
  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.phone && r.phone.includes(searchTerm)) ||
      (r.notes && r.notes.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Pagination state
  const [currentPage, setCurrentPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  // Reset page when filter changes
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, pageSize])

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1
  const paginatedRecords = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredRecords.slice(start, start + pageSize)
  }, [filteredRecords, currentPage, pageSize])

  const handleExportCSV = () => {
    const headers = ["Customer Name", "Phone", "Items / Notes", "Total Debt (PHP)", "Paid Amount (PHP)", "Remaining Balance (PHP)", "Status", "Due Date", "Created Date"]
    const rows = filteredRecords.map(r => {
      const total = Number(r.amount)
      const paid = Number(r.paidAmount)
      const remaining = Math.max(0, total - paid)
      const dueDateStr = formatDate(r.dueDate)
      const createdDateStr = formatDate(r.createdAt)

      return [
        r.customerName,
        r.phone || "",
        r.notes || "",
        total.toFixed(2),
        paid.toFixed(2),
        remaining.toFixed(2),
        r.status,
        dueDateStr,
        createdDateStr
      ]
    })

    exportToCSV(`utang-ledger-${new Date().toISOString().split('T')[0]}`, headers, rows)
  }

  const handleExportPDF = () => {
    exportUtangPDF({
      records: filteredRecords,
      totalOutstanding,
      totalCollected,
      activeDebtorsCount
    })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Utang (Customer Credit)</h1>
          <p className="text-muted-foreground mt-1">Track store credit ledger, customer debts, and repayments.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" className="cursor-pointer" disabled={records.length === 0}>
                  <Download className="mr-2 h-4 w-4 text-primary" /> Export Ledger <ChevronDown className="ml-1.5 h-3.5 w-3.5 opacity-60" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Export Options</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer">
                <FileText className="mr-2 h-4 w-4 text-red-500" />
                <span>Export PDF Ledger</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportCSV} className="cursor-pointer">
                <FileSpreadsheet className="mr-2 h-4 w-4 text-emerald-600" />
                <span>Export CSV Ledger</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <UtangActionDialog mode="create" />
        </div>
      </div>

      {/* Summary Statistic Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-amber-500 via-amber-600 to-orange-700 shadow-xl shadow-amber-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-100">Total Outstanding</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
              ₱{totalOutstanding.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-amber-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>Pending balance to collect</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 shadow-xl shadow-blue-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-600/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-100">Active Debtors</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">{activeDebtorsCount}</div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-blue-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>Customers with open credit</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 shadow-xl shadow-emerald-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-600/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-100">Total Collected</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <CheckCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
              ₱{totalCollected.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-emerald-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>Collected credit repayments</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group rounded-2xl border-none text-white bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-900 shadow-xl shadow-purple-600/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-600/30">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-purple-100">Total Accounts</CardTitle>
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/20 shadow-inner group-hover:rotate-6 transition-transform duration-300">
              <BookOpen className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">{totalRecordsCount}</div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-purple-100 border border-white/10 backdrop-blur-sm mt-3">
              <span>Total credit ledger records</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Card with Search & Filters */}
      <Card className="shadow-sm border-border/50">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-semibold">Credit Ledger</CardTitle>
              <CardDescription>View and manage customer debts, due dates, and payments.</CardDescription>
            </div>
            
            {/* Search and Status Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search customer, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 text-sm"
                />
              </div>

              <div className="flex items-center rounded-lg border p-1 bg-muted/20 gap-1 text-xs">
                {(["ALL", "UNPAID", "PARTIAL", "PAID"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-md transition-all font-medium cursor-pointer ${
                      statusFilter === status
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {status === "ALL" ? "All" : status === "UNPAID" ? "Unpaid" : status === "PARTIAL" ? "Partial" : "Paid"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Customer</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Items / Notes</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Total Debt</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Paid / Remaining</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Status</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Due Date</TableHead>
                <TableHead className="w-[140px] text-right font-semibold whitespace-nowrap px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="h-8 w-8 text-muted-foreground/40" />
                      <p>No credit records found.</p>
                      {searchTerm || statusFilter !== "ALL" ? (
                        <p className="text-xs text-muted-foreground">Try adjusting your search or filter.</p>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRecords.map((r) => {
                  const total = Number(r.amount)
                  const paid = Number(r.paidAmount)
                  const remaining = Math.max(0, total - paid)
                  const percentPaid = Math.min(100, Math.round((paid / (total || 1)) * 100))

                  return (
                    <TableRow key={r.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">{r.customerName}</span>
                          {r.phone ? (
                            <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3" />
                              {r.phone}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell className="px-6 py-4 max-w-[200px] truncate text-sm text-muted-foreground">
                        {r.notes || "—"}
                      </TableCell>

                      <TableCell className="px-6 py-4 font-semibold whitespace-nowrap">
                        ₱{total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </TableCell>

                      <TableCell className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1 min-w-[130px]">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-emerald-600">₱{paid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            <span className="text-amber-600 font-semibold">₱{remaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full transition-all rounded-full ${
                                percentPaid >= 100 ? "bg-emerald-500" : percentPaid > 0 ? "bg-amber-500" : "bg-muted-foreground/30"
                              }`}
                              style={{ width: `${percentPaid}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-6 py-4 whitespace-nowrap">
                        {r.status === "PAID" ? (
                          <Badge variant="outline" className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30 font-semibold">
                            Paid
                          </Badge>
                        ) : r.status === "PARTIAL" ? (
                          <Badge variant="outline" className="bg-amber-500/15 text-amber-600 border-amber-500/30 font-semibold">
                            Partial ({percentPaid}%)
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-red-500/15 text-red-600 border-red-500/30 font-semibold">
                            Unpaid
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {r.dueDate ? (
                          <div className="flex items-center gap-1" suppressHydrationWarning>
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formatDate(r.dueDate)}</span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </TableCell>

                      <TableCell className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {r.status !== "PAID" && (
                            <PaymentDialog utang={r} />
                          )}
                          <UtangActionDialog mode="edit" utang={r} />
                          <DeleteUtangDialog utang={r} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>

        {/* Pagination Bar */}
        {filteredRecords.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t px-6 py-3 gap-4 bg-muted/20">
            <div className="text-xs text-muted-foreground">
              Showing <span className="font-medium text-foreground">{(currentPage - 1) * pageSize + 1}</span> to{" "}
              <span className="font-medium text-foreground">{Math.min(currentPage * pageSize, filteredRecords.length)}</span> of{" "}
              <span className="font-medium text-foreground">{filteredRecords.length}</span> records
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Rows per page:</span>
                <Select value={String(pageSize)} onValueChange={(val) => setPageSize(Number(val))}>
                  <SelectTrigger className="h-8 w-[70px] text-xs">
                    {pageSize}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                >
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </Button>
                <span className="text-xs px-2 font-medium">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                >
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

