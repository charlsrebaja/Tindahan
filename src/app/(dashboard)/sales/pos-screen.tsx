"use client"

import * as React from "react"
import { Search, Loader2, Minus, Plus, Trash2, ShoppingCart, CheckCircle2, Package, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import { useCartStore } from "@/lib/store/use-cart-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { fetchProductBySkuOrBarcode, processCheckout, fetchPOSData } from "./actions"

interface POSProduct {
  id: string
  sku: string
  name: string
  sellingPrice: number
  quantity: number
  image?: string | null
  categoryId: string
  category: {
    id: string
    name: string
  }
}

interface Category {
  id: string
  name: string
}

export function POSScreen() {
  const [scanQuery, setScanQuery] = React.useState("")
  const [isSearching, setIsSearching] = React.useState(false)
  const [isCheckingOut, setIsCheckingOut] = React.useState(false)
  const [searchError, setSearchError] = React.useState<string | null>(null)
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null)
  const [checkoutSuccess, setCheckoutSuccess] = React.useState(false)

  // Catalog State
  const [products, setProducts] = React.useState<POSProduct[]>([])
  const [categories, setCategories] = React.useState<Category[]>([])
  const [isLoadingCatalog, setIsLoadingCatalog] = React.useState(true)
  const [catalogSearch, setCatalogSearch] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("all")
  
  const inputRef = React.useRef<HTMLInputElement>(null)
  
  const { items, addItem, removeItem, updateQuantity, clearCart, total } = useCartStore()

  // Load catalog on mount
  const loadCatalog = React.useCallback(async () => {
    setIsLoadingCatalog(true)
    const res = await fetchPOSData()
    if (res.success) {
      setProducts(res.products as POSProduct[])
      setCategories(res.categories)
    } else {
      toast.error("Failed to load catalog", { description: res.error })
    }
    setIsLoadingCatalog(false)
  }, [])

  React.useEffect(() => {
    loadCatalog()
  }, [loadCatalog])

  // Auto-focus input on mount
  React.useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!scanQuery.trim()) return

    setIsSearching(true)
    setSearchError(null)
    setCheckoutSuccess(false)
    setCheckoutError(null)

    const result = await fetchProductBySkuOrBarcode(scanQuery.trim())
    
    if (result.success && result.product) {
      if (result.product.quantity > 0) {
        addItem(result.product)
        setScanQuery("")
        toast.success(`Added ${result.product.name} to cart`)
      } else {
        setSearchError("Product is out of stock.")
      }
    } else {
      setSearchError(result.error || "Product not found.")
    }
    
    setIsSearching(false)
    // Refocus for next scan
    inputRef.current?.focus()
  }

  const handleAddProductFromCatalog = (product: POSProduct) => {
    const cartItem = items.find((i) => i.id === product.id)
    const currentQtyInCart = cartItem ? cartItem.quantity : 0
    
    if (product.quantity <= 0) {
      toast.error(`${product.name} is out of stock.`)
      return
    }

    if (currentQtyInCart >= product.quantity) {
      toast.error(`Maximum available stock (${product.quantity}) reached for ${product.name}.`)
      return
    }

    addItem({
      id: product.id,
      sku: product.sku,
      name: product.name,
      sellingPrice: product.sellingPrice,
      quantity: product.quantity,
      image: product.image,
    })

    toast.success(`Added ${product.name} to cart`)
    inputRef.current?.focus()
  }

  const handleCheckout = async () => {
    if (items.length === 0) return
    
    setIsCheckingOut(true)
    setCheckoutError(null)
    
    const result = await processCheckout(items)
    
    if (result.success) {
      clearCart()
      setCheckoutSuccess(true)
      toast.success("Success", { description: "Checkout Complete!" })
      // Refresh product stock in catalog
      loadCatalog()
      // Refocus input
      setTimeout(() => inputRef.current?.focus(), 100)
    } else {
      const errorMsg = result.error || "Checkout failed."
      setCheckoutError(errorMsg)
      toast.error("Error", { description: errorMsg })
    }
    
    setIsCheckingOut(false)
  }

  const [displayLimit, setDisplayLimit] = React.useState(24)

  // Filter products by search and category
  const filteredProducts = React.useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategory === "all" || product.categoryId === selectedCategory
      const query = catalogSearch.toLowerCase().trim()
      const matchesSearch = !query || 
        product.name.toLowerCase().includes(query) || 
        product.sku.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [products, selectedCategory, catalogSearch])

  React.useEffect(() => {
    setDisplayLimit(24)
  }, [catalogSearch, selectedCategory])

  const visibleProducts = React.useMemo(() => {
    return filteredProducts.slice(0, displayLimit)
  }, [filteredProducts, displayLimit])


  // Total quantity of items in cart
  const totalItemCount = React.useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0)
  }, [items])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Left Column: Scanner & Product Catalog */}
      <div className="lg:col-span-7 space-y-6 flex flex-col">
        
        {/* Scanner / Barcode Card */}
        <Card className="shadow-sm border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold flex items-center justify-between">
              <span className="flex items-center">
                <Search className="mr-2 h-5 w-5 text-primary" /> Scan Item
              </span>
              <span className="text-xs text-muted-foreground font-normal">Barcode or SKU</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    ref={inputRef}
                    value={scanQuery}
                    onChange={(e) => setScanQuery(e.target.value)}
                    placeholder="Scan barcode or type SKU..."
                    disabled={isSearching || isCheckingOut}
                    className="text-base py-5 pr-10"
                    autoFocus
                  />
                  {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </div>
                <Button size="lg" type="submit" className="text-base h-11 px-6 cursor-pointer" disabled={isSearching || isCheckingOut || !scanQuery.trim()}>
                  Add to Cart
                </Button>
              </div>
              {searchError && (
                <p className="text-sm text-destructive font-medium">{searchError}</p>
              )}
            </form>
          </CardContent>
        </Card>

        {checkoutSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
              <div>
                <h4 className="font-bold text-base">Checkout Complete!</h4>
                <p className="text-xs text-emerald-700">The sale has been successfully recorded and inventory updated.</p>
              </div>
            </div>
            <Button size="sm" variant="outline" className="border-emerald-300 text-emerald-800 hover:bg-emerald-100 cursor-pointer" onClick={() => setCheckoutSuccess(false)}>
              Dismiss
            </Button>
          </div>
        )}

        {/* Product Catalog Card */}
        <Card className="shadow-sm border-border/50 flex-1 flex flex-col min-h-[480px]">
          <CardHeader className="pb-3 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg font-bold flex items-center">
                  <Package className="mr-2 h-5 w-5 text-primary" /> Product Catalog
                </CardTitle>
                <CardDescription className="text-xs">
                  Click any product card to add it to the cart
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer self-end sm:self-auto" onClick={loadCatalog} disabled={isLoadingCatalog}>
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingCatalog ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {/* Search & Category Filter Controls */}
            <div className="space-y-3 pt-2">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search products by name or SKU..."
                  className="pl-9 pr-9 text-sm h-10"
                />
                {catalogSearch && (
                  <button 
                    onClick={() => setCatalogSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                    type="button"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  className="h-7 text-xs rounded-full px-3 shrink-0 cursor-pointer"
                  onClick={() => setSelectedCategory("all")}
                >
                  All Items ({products.length})
                </Button>
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length
                  return (
                    <Button
                      key={cat.id}
                      variant={selectedCategory === cat.id ? "default" : "outline"}
                      size="sm"
                      className="h-7 text-xs rounded-full px-3 shrink-0 cursor-pointer"
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      {cat.name} ({count})
                    </Button>
                  )
                })}
              </div>
            </div>
          </CardHeader>

          {/* Product Cards Grid */}
          <CardContent className="p-4 flex-1 overflow-y-auto max-h-[520px]">
            {isLoadingCatalog ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-3 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm font-medium">Loading products...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-2 text-center text-muted-foreground">
                <Package className="h-10 w-10 text-muted-foreground/40" />
                <p className="font-semibold text-base">No products found</p>
                <p className="text-xs">Try adjusting your search query or category filter.</p>
                {(catalogSearch || selectedCategory !== "all") && (
                  <Button 
                    variant="link" 
                    size="sm" 
                    onClick={() => { setCatalogSearch(""); setSelectedCategory("all"); }}
                    className="text-xs text-primary cursor-pointer"
                  >
                    Reset filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {visibleProducts.map((product) => {
                    const cartItem = items.find((i) => i.id === product.id)
                    const cartQty = cartItem ? cartItem.quantity : 0
                    const remainingStock = product.quantity - cartQty
                    const isOutOfStock = product.quantity <= 0
                    const isMaxInCart = !isOutOfStock && remainingStock <= 0

                    return (
                      <div
                        key={product.id}
                        onClick={() => !isOutOfStock && !isMaxInCart && handleAddProductFromCatalog(product)}
                        className={`group relative rounded-xl border p-3 flex flex-col justify-between transition-all duration-200 ${
                          isOutOfStock || isMaxInCart
                            ? "bg-muted/40 border-muted opacity-65 cursor-not-allowed"
                            : "bg-card hover:border-primary/60 hover:shadow-md cursor-pointer active:scale-[0.98]"
                        }`}
                      >
                        {/* Top Bar: Stock Badge & Cart Qty */}
                        <div className="flex items-start justify-between gap-1 mb-2">
                          {isOutOfStock ? (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                              Out of Stock
                            </Badge>
                          ) : isMaxInCart ? (
                            <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                              Max in Cart
                            </Badge>
                          ) : (
                            <Badge 
                              variant={remainingStock <= 5 ? "warning" : "secondary"} 
                              className="text-[10px] px-1.5 py-0 font-medium"
                            >
                              Stock: {remainingStock}
                            </Badge>
                          )}

                          {cartQty > 0 && (
                            <Badge variant="default" className="text-[10px] px-1.5 py-0 font-bold bg-primary text-primary-foreground">
                              {cartQty} in cart
                            </Badge>
                          )}
                        </div>

                        {/* Image Thumbnail */}
                        <div className="h-24 w-full rounded-lg border bg-muted/30 overflow-hidden flex items-center justify-center shrink-0 mb-2 group-hover:bg-muted/50 transition-colors">
                          {product.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img 
                              src={product.image} 
                              alt={product.name} 
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" 
                            />
                          ) : (
                            <Package className="h-8 w-8 text-muted-foreground/40 group-hover:scale-110 transition-transform" />
                          )}
                        </div>

                        {/* Details */}
                        <div>
                          <div className="font-semibold text-xs text-foreground line-clamp-1 group-hover:text-primary transition-colors" title={product.name}>
                            {product.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {product.sku}
                          </div>
                          <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            ₱{product.sellingPrice.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {visibleProducts.length < filteredProducts.length && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium cursor-pointer"
                      onClick={() => setDisplayLimit((prev) => prev + 24)}
                    >
                      Load More Products ({filteredProducts.length - visibleProducts.length} remaining)
                    </Button>
                  </div>
                )}
              </div>
            )}

          </CardContent>
        </Card>
      </div>

      {/* Right Column: Cart Summary */}
      <Card className="lg:col-span-5 shadow-sm border-border/50 flex flex-col min-h-[550px] sticky top-6">
        <CardHeader className="pb-3 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold flex items-center">
              <ShoppingCart className="mr-2 h-5 w-5 text-primary" /> Current Sale
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-medium px-2.5 py-1">
                {items.length} {items.length === 1 ? 'item' : 'items'} ({totalItemCount} pcs)
              </Badge>
              {items.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-7 text-xs text-muted-foreground hover:text-destructive px-2 cursor-pointer"
                  onClick={clearCart}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-0 max-h-[450px]">
          <Table>
            <TableHeader className="bg-muted/30 sticky top-0 backdrop-blur-md z-10">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-4 py-3">Product</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-3 py-3">Price</TableHead>
                <TableHead className="text-center font-semibold whitespace-nowrap w-[110px] px-2 py-3">Qty</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-3 py-3">Subtotal</TableHead>
                <TableHead className="w-[40px] px-2 py-3"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-64 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <ShoppingCart className="h-10 w-10 text-muted-foreground/30" />
                      <p className="font-medium text-base">Cart is empty</p>
                      <p className="text-xs max-w-[200px]">Scan an item or click a product from the catalog to begin.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id} className="transition-colors hover:bg-muted/50 group">
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-md border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
                          {item.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-3.5 w-3.5 text-muted-foreground/60" />
                          )}
                        </div>
                        <div className="min-w-0 max-w-[130px]">
                          <div className="font-medium text-xs text-foreground truncate" title={item.name}>{item.name}</div>
                          <div className="text-[10px] text-muted-foreground truncate">{item.sku}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap px-3 text-xs text-muted-foreground">
                      ₱{item.sellingPrice.toFixed(2)}
                    </TableCell>
                    <TableCell className="px-2 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-6 w-6 text-muted-foreground hover:text-foreground cursor-pointer"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">{item.quantity}</span>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-6 w-6 text-muted-foreground hover:text-foreground cursor-pointer"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.quantity >= item.maxStock && (
                        <p className="text-[9px] text-amber-600 dark:text-amber-400 text-center mt-0.5 leading-tight font-medium">Max stock</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-xs text-foreground tabular-nums whitespace-nowrap px-3">
                      ₱{(item.sellingPrice * item.quantity).toFixed(2)}
                    </TableCell>
                    <TableCell className="px-2 whitespace-nowrap">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>

        <div className="p-4 border-t bg-muted/20 space-y-4">
          <div className="space-y-1 px-1">
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>Total Items</span>
              <span className="font-medium">{items.length} items ({totalItemCount} pcs)</span>
            </div>
            <div className="flex justify-between items-end pt-1">
              <div className="text-base text-muted-foreground font-semibold">Grand Total</div>
              <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">₱{total().toFixed(2)}</div>
            </div>
          </div>
          
          {checkoutError && (
            <div className="p-3 text-xs bg-destructive/15 text-destructive border border-destructive/20 rounded-md font-medium">
              {checkoutError}
            </div>
          )}

          <Button 
            size="lg" 
            className="w-full text-base h-14 font-bold cursor-pointer" 
            disabled={items.length === 0 || isCheckingOut}
            onClick={handleCheckout}
          >
            {isCheckingOut ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
            ) : (
              "Complete Checkout"
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
