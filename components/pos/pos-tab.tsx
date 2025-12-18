"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ShoppingCart, Search, ScanLine, Plus, Minus, Trash2, CreditCard, RefreshCw, DollarSign, TrendingUp, Package, Camera } from "lucide-react"
import { Product } from "@/types"
import { useProducts } from "@/hooks/use-products"
import { useSales } from "@/hooks/use-sales"
import { useCart } from "@/hooks/use-cart"
import { api } from "@/lib/services/api"
import { useToast } from "@/components/ui/use-toast"
import { InvoiceView } from "@/components/invoice-view"
import { BarcodeCameraScanner } from "@/components/barcode-camera-scanner"

interface POSTabProps {
  onFocusedInputChange?: (input: HTMLInputElement | null) => void
  onShowKeyboard?: () => void
}

export function POSTab({ onFocusedInputChange, onShowKeyboard }: POSTabProps) {
  const { products, loadProducts } = useProducts()
  const { sales, loadSales } = useSales()
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart, cartTotal, cartItemsCount } = useCart(products)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [combinedPayment, setCombinedPayment] = useState(false)
  const [cashAmount, setCashAmount] = useState("")
  const [cardAmount, setCardAmount] = useState("")
  const [barcodeInput, setBarcodeInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [showCameraScanner, setShowCameraScanner] = useState(false)
  const [selectedProductForVariant, setSelectedProductForVariant] = useState<Product | null>(null)
  const barcodeInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory
    return matchesSearch && matchesCategory && p.active
  })

  const categories = ["all", ...Array.from(new Set(products.map(p => p.category)))]

  const scanBarcode = async (barcode: string) => {
    if (!barcode || barcode.trim() === "") return
    
    try {
      const product = await api.products.getByBarcode(barcode)
      if (product) {
        addToCart(product)
        setBarcodeInput("")
        setShowCameraScanner(false)
        toast({
          title: "Producto agregado",
          description: `${product.name} agregado al carrito`,
        })
        if (barcodeInputRef.current) {
          barcodeInputRef.current.focus()
        }
      } else {
        toast({
          title: "Producto no encontrado",
          description: `No se encontró un producto con código ${barcode}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al buscar producto por código de barras",
        variant: "destructive",
      })
    }
  }

  const handleCameraScan = (barcode: string) => {
    scanBarcode(barcode)
  }

  const handleBarcodeKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      scanBarcode(barcodeInput)
    }
  }

  const processPayment = async () => {
    if (cart.length === 0) return
    
    if (combinedPayment) {
      const cash = parseFloat(cashAmount) || 0
      const card = parseFloat(cardAmount) || 0
      const total = cartTotal * 1.19
      
      if (cash + card < total) {
        toast({
          title: "Pago insuficiente",
          description: `Total: $${total.toFixed(2)}. Pagado: $${(cash + card).toFixed(2)}`,
          variant: "destructive",
        })
        return
      }
    }
    
    setLoading(true)
    try {
      const saleItems = cart.map(item => ({
        productId: item.productId,
        productName: item.name,
        variantId: item.variantId,
        variantInfo: item.variantInfo,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      }))

      const response = await api.sales.create({
        items: saleItems,
        paymentMethod: combinedPayment 
          ? `Efectivo: $${(parseFloat(cashAmount) || 0).toFixed(2)} + Tarjeta: $${(parseFloat(cardAmount) || 0).toFixed(2)}` 
          : paymentMethod,
        status: "completed",
      })

      toast({
        title: "Venta completada",
        description: `Total: $${response.total.toFixed(2)} - ID: ${response.id}`,
      })
      clearCart()
      setCombinedPayment(false)
      setCashAmount("")
      setCardAmount("")
      setPaymentMethod("cash")
      await loadProducts()
      await loadSales()
      await viewInvoice(response.id)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo procesar la venta",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const viewInvoice = async (saleId: string) => {
    try {
      const invoice = await api.invoices.getById(saleId)
      setSelectedInvoice(invoice)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cargar la factura",
        variant: "destructive",
      })
    }
  }

  const todaySales = sales.filter(s => {
    const saleDate = new Date(s.date)
    const today = new Date()
    return saleDate.toDateString() === today.toDateString()
  })

  const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0)
  const todayTransactions = todaySales.length
  const avgTicket = todayTransactions > 0 ? todayTotal / todayTransactions : 0
  const todayItems = todaySales.reduce((sum, s) => sum + s.items.reduce((itemSum: number, item: any) => itemSum + item.quantity, 0), 0)

  return (
    <>
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4 mb-4 sm:mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Ventas Hoy</CardTitle>
            <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold">${todayTotal.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{todaySales.length} transacciones</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Transacciones</CardTitle>
            <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold">{todayTransactions}</div>
            <p className="text-xs text-muted-foreground">Hoy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Ticket Promedio</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold">${avgTicket.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Promedio hoy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Productos Vendidos</CardTitle>
            <Package className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold">{todayItems}</div>
            <p className="text-xs text-muted-foreground">Hoy</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="space-y-3">
                <div className="relative flex items-center gap-2">
                  <ScanLine className="absolute left-2 sm:left-3 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground z-10" />
                  <Input
                    ref={barcodeInputRef}
                    placeholder="Escanear código..."
                    className="flex-1 pl-8 sm:pl-10 pr-16 sm:pr-20 text-sm sm:text-base"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    onKeyPress={handleBarcodeKeyPress}
                    autoFocus
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="absolute right-1 sm:right-2 h-8 w-8 sm:h-10 sm:w-10"
                    onClick={() => setShowCameraScanner(true)}
                    title="Escanear con cámara"
                  >
                    <Camera className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <CardTitle className="text-lg sm:text-xl">Productos</CardTitle>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar..."
                        className="pl-8 w-full sm:w-48 lg:w-64 text-sm sm:text-base"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={(e) => {
                          onFocusedInputChange?.(e.target)
                          onShowKeyboard?.()
                        }}
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-full sm:w-32 lg:w-40 text-sm sm:text-base">
                        <SelectValue placeholder="Categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>
                            {cat === "all" ? "Todas" : cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] sm:h-[500px]">
                <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-2 pr-2 sm:pr-4">
                  {filteredProducts.map(product => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => {
                        if (product.hasVariants && product.variants && product.variants.length > 0) {
                          setSelectedProductForVariant(product)
                        } else {
                          addToCart(product)
                        }
                      }}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.category}</p>
                        <p className="text-sm font-semibold mt-1">${product.price.toFixed(2)}</p>
                        {product.hasVariants && (
                          <p className="text-xs text-muted-foreground mt-1">Tiene variantes</p>
                        )}
                      </div>
                      <Badge variant={product.hasVariants ? "outline" : (product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive")}>
                        {product.hasVariants ? "Variantes" : `Stock: ${product.stock}`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                Carrito ({cartItemsCount})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-6 sm:py-8">
                  <ShoppingCart className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-xs sm:text-sm text-muted-foreground">El carrito está vacío</p>
                </div>
              ) : (
                <ScrollArea className="h-[300px] sm:h-[400px]">
                  <div className="space-y-3 pr-4">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} c/u</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => updateQuantity(item.id, -1)}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Reducir cantidad</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => updateQuantity(item.id, 1)}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Aumentar cantidad</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Se eliminará {item.name} del carrito.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => removeFromCart(item.id)}>
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
            {cart.length > 0 && (
              <CardFooter className="flex flex-col gap-3">
                <Separator />
                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-base sm:text-lg font-semibold">Total:</span>
                    <span className="text-xl sm:text-2xl font-bold">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="combined-payment"
                        checked={combinedPayment}
                        onCheckedChange={(checked) => {
                          setCombinedPayment(checked as boolean)
                          if (!checked) {
                            setCashAmount("")
                            setCardAmount("")
                          }
                        }}
                      />
                      <Label htmlFor="combined-payment" className="cursor-pointer">Pago Combinado</Label>
                    </div>
                    {combinedPayment ? (
                      <div className="space-y-2 pl-6">
                        <div className="space-y-1">
                          <Label htmlFor="cash-amount">Efectivo ($)</Label>
                          <Input
                            id="cash-amount"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={cashAmount}
                            onChange={(e) => setCashAmount(e.target.value)}
                            onFocus={(e) => {
                              onFocusedInputChange?.(e.target)
                              onShowKeyboard?.()
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="card-amount">Tarjeta ($)</Label>
                          <Input
                            id="card-amount"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={cardAmount}
                            onChange={(e) => setCardAmount(e.target.value)}
                            onFocus={(e) => {
                              onFocusedInputChange?.(e.target)
                              onShowKeyboard?.()
                            }}
                          />
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Total: ${((parseFloat(cashAmount) || 0) + (parseFloat(cardAmount) || 0)).toFixed(2)} / ${(cartTotal * 1.19).toFixed(2)}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label>Método de Pago</Label>
                        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Efectivo</SelectItem>
                            <SelectItem value="card">Tarjeta</SelectItem>
                            <SelectItem value="transfer">Transferencia</SelectItem>
                            <SelectItem value="nequi">Nequi</SelectItem>
                            <SelectItem value="daviplata">Daviplata</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="flex-1 text-sm sm:text-base" disabled={loading}>
                          Limpiar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="mx-4 sm:mx-auto">
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Limpiar carrito?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción eliminará todos los productos del carrito.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={clearCart}>
                            Limpiar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <Button className="flex-1 text-sm sm:text-base" onClick={processPayment} disabled={loading}>
                      {loading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4 mr-2" />
                      )}
                      <span className="hidden sm:inline">Procesar Pago</span>
                      <span className="sm:hidden">Pagar</span>
                    </Button>
                  </div>
                </div>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>

      {selectedInvoice && (
        <InvoiceView
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      <BarcodeCameraScanner
        open={showCameraScanner}
        onScan={handleCameraScan}
        onClose={() => setShowCameraScanner(false)}
      />

      <Dialog open={!!selectedProductForVariant} onOpenChange={(open) => !open && setSelectedProductForVariant(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Seleccionar Variante</DialogTitle>
            <DialogDescription>
              {selectedProductForVariant?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {selectedProductForVariant?.variants?.map(variant => (
              <div
                key={variant.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                onClick={() => {
                  if (variant.stock > 0) {
                    addToCart(selectedProductForVariant, variant.id, `${variant.name}: ${variant.value}`)
                    setSelectedProductForVariant(null)
                  } else {
                    toast({
                      title: "Sin stock",
                      description: `No hay stock disponible para ${variant.name}: ${variant.value}`,
                      variant: "destructive",
                    })
                  }
                }}
              >
                <div className="flex-1">
                  <p className="font-medium">{variant.name}: {variant.value}</p>
                  <p className="text-sm text-muted-foreground">
                    Precio: ${(selectedProductForVariant.price + (variant.priceModifier || 0)).toFixed(2)}
                    {variant.priceModifier !== 0 && (
                      <span className="text-xs ml-1">
                        ({variant.priceModifier > 0 ? "+" : ""}${variant.priceModifier.toFixed(2)})
                      </span>
                    )}
                  </p>
                </div>
                <Badge variant={variant.stock > 10 ? "default" : variant.stock > 0 ? "secondary" : "destructive"}>
                  Stock: {variant.stock}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedProductForVariant(null)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

