"use client"

import * as React from "react"
import { Search, Loader2, Minus, Plus, Trash2, ShoppingCart, CheckCircle2 } from "lucide-react"
import { useCartStore } from "@/lib/store/use-cart-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchProductBySkuOrBarcode, processCheckout } from "./actions"

export function POSScreen() {
  const [scanQuery, setScanQuery] = React.useState("")
  const [isSearching, setIsSearching] = React.useState(false)
  const [isCheckingOut, setIsCheckingOut] = React.useState(false)
  const [searchError, setSearchError] = React.useState<string | null>(null)
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null)
  const [checkoutSuccess, setCheckoutSuccess] = React.useState(false)
  
  const inputRef = React.useRef<HTMLInputElement>(null)
  
  const { items, addItem, removeItem, updateQuantity, clearCart, total } = useCartStore()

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

  const handleCheckout = async () => {
    if (items.length === 0) return
    
    setIsCheckingOut(true)
    setCheckoutError(null)
    
    const result = await processCheckout(items)
    
    if (result.success) {
      clearCart()
      setCheckoutSuccess(true)
      // Refocus input
      setTimeout(() => inputRef.current?.focus(), 100)
    } else {
      setCheckoutError(result.error || "Checkout failed.")
    }
    
    setIsCheckingOut(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Column: Scanner / Input */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-card border rounded-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Search className="mr-2 h-5 w-5" /> Scan Item
          </h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative">
              <Input
                ref={inputRef}
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                placeholder="Scan barcode or type SKU..."
                disabled={isSearching || isCheckingOut}
                className="text-lg py-6"
                autoFocus
              />
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            {searchError && (
              <p className="text-sm text-red-500 font-medium">{searchError}</p>
            )}
            <Button type="submit" className="w-full" disabled={isSearching || isCheckingOut || !scanQuery.trim()}>
              Add to Cart
            </Button>
          </form>
        </div>

        {checkoutSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-md p-6 flex flex-col items-center justify-center text-center space-y-2">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <h3 className="text-lg font-bold">Checkout Complete!</h3>
            <p className="text-sm">The sale has been successfully recorded.</p>
          </div>
        )}
      </div>

      {/* Right Column: Cart Summary */}
      <div className="lg:col-span-2 bg-card border rounded-md flex flex-col h-[calc(100vh-12rem)] min-h-[500px]">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center">
            <ShoppingCart className="mr-2 h-5 w-5" /> Current Sale
          </h2>
          <div className="text-sm text-muted-foreground">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0">
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center w-[150px]">Qty</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                    Cart is empty. Scan an item to begin.
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.name}
                      <span className="block text-xs text-muted-foreground">{item.sku}</span>
                    </TableCell>
                    <TableCell className="text-right">${item.sellingPrice.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.quantity >= item.maxStock && (
                        <p className="text-[10px] text-red-500 text-center mt-1 leading-tight">Max stock</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      ${(item.sellingPrice * item.quantity).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="p-6 border-t bg-muted/20 space-y-4">
          <div className="flex justify-between items-end">
            <div className="text-muted-foreground font-medium">Total</div>
            <div className="text-4xl font-black">${total().toFixed(2)}</div>
          </div>
          
          {checkoutError && (
            <div className="p-3 text-sm bg-red-100 text-red-900 border border-red-200 rounded-md">
              {checkoutError}
            </div>
          )}

          <Button 
            size="lg" 
            className="w-full text-lg h-14" 
            disabled={items.length === 0 || isCheckingOut}
            onClick={handleCheckout}
          >
            {isCheckingOut ? (
              <><Loader2 className="mr-2 h-6 w-6 animate-spin" /> Processing...</>
            ) : (
              "Complete Checkout"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
