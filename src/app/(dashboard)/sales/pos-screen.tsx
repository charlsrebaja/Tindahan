"use client"

import * as React from "react"
import { Search, Loader2, Minus, Plus, Trash2, ShoppingCart, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
      toast.success("Success", { description: "Checkout Complete!" })
      // Refocus input
      setTimeout(() => inputRef.current?.focus(), 100)
    } else {
      const errorMsg = result.error || "Checkout failed."
      setCheckoutError(errorMsg)
      toast.error("Error", { description: errorMsg })
    }
    
    setIsCheckingOut(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left Column: Scanner / Input */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="shadow-sm border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold flex items-center">
              <Search className="mr-2 h-5 w-5 text-primary" /> Scan Item
            </CardTitle>
          </CardHeader>
          <CardContent>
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
                <p className="text-sm text-destructive font-medium">{searchError}</p>
              )}
              <Button size="lg" type="submit" className="w-full text-base h-12" disabled={isSearching || isCheckingOut || !scanQuery.trim()}>
                Add to Cart
              </Button>
            </form>
          </CardContent>
        </Card>

        {checkoutSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md p-6 flex flex-col items-center justify-center text-center space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <h3 className="text-xl font-bold">Checkout Complete!</h3>
            <p className="text-sm">The sale has been successfully recorded.</p>
          </div>
        )}
      </div>

      {/* Right Column: Cart Summary */}
      <Card className="lg:col-span-2 shadow-sm border-border/50 flex flex-col h-[calc(100vh-14rem)] min-h-[500px]">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold flex items-center">
              <ShoppingCart className="mr-2 h-5 w-5 text-primary" /> Current Sale
            </CardTitle>
            <div className="text-sm font-medium px-3 py-1 bg-muted rounded-full text-muted-foreground">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-auto p-0">
          <Table>
            <TableHeader className="bg-muted/30 sticky top-0 backdrop-blur-md z-10">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold whitespace-nowrap px-6">Product</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Price</TableHead>
                <TableHead className="text-center font-semibold whitespace-nowrap w-[150px] px-6">Qty</TableHead>
                <TableHead className="text-right font-semibold whitespace-nowrap px-6">Subtotal</TableHead>
                <TableHead className="w-[60px] px-6"></TableHead>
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
                  <TableRow key={item.id} className="transition-colors hover:bg-muted/50 group">
                    <TableCell className="px-6 whitespace-nowrap">
                      <div className="font-medium text-foreground">{item.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{item.sku}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap px-6 text-muted-foreground">
                      ₱{item.sellingPrice.toFixed(2)}
                    </TableCell>
                    <TableCell className="px-6 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-10 text-center font-bold tabular-nums">{item.quantity}</span>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.quantity >= item.maxStock && (
                        <p className="text-[10px] text-destructive text-center mt-1 leading-tight font-medium">Max stock</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-foreground tabular-nums whitespace-nowrap px-6">
                      ₱{(item.sellingPrice * item.quantity).toFixed(2)}
                    </TableCell>
                    <TableCell className="px-6 whitespace-nowrap">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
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
        </CardContent>

        <div className="p-6 border-t bg-muted/20 space-y-6">
          <div className="flex justify-between items-end px-2">
            <div className="text-lg text-muted-foreground font-semibold">Total</div>
            <div className="text-5xl font-black text-emerald-600 tracking-tight">₱{total().toFixed(2)}</div>
          </div>
          
          {checkoutError && (
            <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md font-medium">
              {checkoutError}
            </div>
          )}

          <Button 
            size="lg" 
            className="w-full text-lg h-16 font-bold" 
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
      </Card>
    </div>
  )
}
