"use client"

import * as React from "react"
import { Search, Package, ChevronLeft, ChevronRight } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DeleteProductDialog, ProductActionDialog } from "./product-actions"
import { ProductHistoryDialog } from "./product-history-dialog"

interface ProductListProps {
  initialProducts: any[]
  categories: { id: string; name: string }[]
  suppliers: { id: string; name: string }[]
  isAdmin: boolean
}

export function ProductList({ initialProducts, categories, suppliers, isAdmin }: ProductListProps) {
  const [search, setSearch] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState("all")
  const [supplierFilter, setSupplierFilter] = React.useState("all")

  // Pagination state
  const [currentPage, setCurrentPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const filteredProducts = React.useMemo(() => {
    return initialProducts.filter((product) => {
      const matchesSearch = 
        product.name.toLowerCase().includes(search.toLowerCase()) || 
        product.sku.toLowerCase().includes(search.toLowerCase())
      
      const matchesCategory = categoryFilter === "all" || product.categoryId === categoryFilter
      const matchesSupplier = supplierFilter === "all" || (product.supplierId === supplierFilter) || (supplierFilter === "unassigned" && !product.supplierId)

      return matchesSearch && matchesCategory && matchesSupplier
    })
  }, [initialProducts, search, categoryFilter, supplierFilter])

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1)
  }, [search, categoryFilter, supplierFilter, pageSize])

  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1
  const paginatedProducts = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredProducts.slice(start, start + pageSize)
  }, [filteredProducts, currentPage, pageSize])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative w-full sm:max-w-[300px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or SKU..."
            className="pl-9 w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val as string)}>
            <SelectTrigger className="w-[140px] sm:w-[160px]">
              {categoryFilter === "all" ? "All Categories" : categories.find(c => c.id === categoryFilter)?.name}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={supplierFilter} onValueChange={(val) => setSupplierFilter(val as string)}>
            <SelectTrigger className="w-[140px] sm:w-[160px]">
              {supplierFilter === "all" ? "All Suppliers" : supplierFilter === "unassigned" ? "Unassigned" : suppliers.find(s => s.id === supplierFilter)?.name}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Suppliers</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(search || categoryFilter !== "all" || supplierFilter !== "all") && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full sm:w-auto"
              onClick={() => {
                setSearch("")
                setCategoryFilter("all")
                setSupplierFilter("all")
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">SKU</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Barcode</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Name</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Category</TableHead>
                <TableHead className="font-semibold whitespace-nowrap px-6">Supplier</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Cost Price</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Selling Price</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Stock</TableHead>
                {isAdmin && <TableHead className="w-[140px] text-right font-semibold whitespace-nowrap px-6">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 9 : 8} className="h-32 text-center text-muted-foreground">
                    {initialProducts.length === 0 ? "No products found. Add a product to get started." : "No products match your search criteria."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((product) => (
                  <TableRow key={product.id} className="transition-colors hover:bg-muted/50 group">
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap px-6">{product.sku}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap px-6">{product.barcode || "—"}</TableCell>
                    <TableCell className="font-medium text-foreground whitespace-nowrap px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
                          {product.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-4 w-4 text-muted-foreground/60" />
                          )}
                        </div>
                        <span>{product.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 text-muted-foreground whitespace-nowrap">{product.category.name}</TableCell>
                    <TableCell className="px-6 text-muted-foreground whitespace-nowrap">{product.supplier?.name || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap px-6 text-muted-foreground">
                      ₱{Number(product.costPrice).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums whitespace-nowrap px-6 text-foreground">
                      ₱{Number(product.sellingPrice).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap px-6">
                      <Badge variant={product.quantity <= product.reorderLevel ? "destructive" : "secondary"} className="tabular-nums font-bold">
                        {product.quantity}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right px-6">
                        <div className="flex justify-end gap-1 transition-opacity">
                          <ProductHistoryDialog product={{ id: product.id, name: product.name }} />
                          <ProductActionDialog 
                            mode="edit" 
                            product={product} 
                            categories={categories} 
                            suppliers={suppliers} 
                          />
                          <DeleteProductDialog product={{ id: product.id, name: product.name }} />
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Bar */}
        {filteredProducts.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t px-6 py-3 gap-4 bg-muted/20">
            <div className="text-xs text-muted-foreground">
              Showing <span className="font-medium text-foreground">{(currentPage - 1) * pageSize + 1}</span> to{" "}
              <span className="font-medium text-foreground">{Math.min(currentPage * pageSize, filteredProducts.length)}</span> of{" "}
              <span className="font-medium text-foreground">{filteredProducts.length}</span> products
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
                  <ChevronLeft className="h-4 w-4" />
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
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

