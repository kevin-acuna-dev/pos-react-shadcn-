"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useProducts } from "@/hooks/use-products"
import { useToast } from "@/components/ui/use-toast"
import { ProductVariant } from "@/types"
import { Plus, Settings, RefreshCw, Search, Edit, Trash2, MoreHorizontal, Info, Printer, Download, X } from "lucide-react"

interface ProductsTabProps {
  onFocusedInputChange?: (input: HTMLInputElement | null) => void
  onShowKeyboard?: () => void
}

export function ProductsTab({ onFocusedInputChange, onShowKeyboard }: ProductsTabProps) {
  const { products, loading, createProduct, updateProduct, deleteProduct, loadProducts } = useProducts()
  const [newProduct, setNewProduct] = useState({ name: "", price: "", stock: "", category: "", description: "", barcode: "", active: true, hasVariants: false })
  const [newVariants, setNewVariants] = useState<Array<{ name: string; value: string; priceModifier: string; stock: string }>>([])
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [editingVariants, setEditingVariants] = useState<Array<{ id?: string; name: string; value: string; priceModifier: number; stock: number; barcode?: string }>>([])
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [autoSave, setAutoSave] = useState(false)
  const [createdProduct, setCreatedProduct] = useState<any>(null)
  const [showBarcodeDialog, setShowBarcodeDialog] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (showBarcodeDialog && createdProduct?.barcode) {
      const generateBarcode = async () => {
        try {
          const jsbarcodeModule = await import("jsbarcode")
          const JsBarcode = (jsbarcodeModule as any).default || jsbarcodeModule
          
          const checkAndGenerate = () => {
            const svgElement = document.getElementById("barcode-svg")
            if (svgElement && createdProduct.barcode) {
              try {
                svgElement.innerHTML = ""
                const barcodeValue = String(createdProduct.barcode)
                const barcodeLength = barcodeValue.length
                
                let format = "CODE128"
                let useFormat = format
                
                if (barcodeLength === 13 && /^\d{13}$/.test(barcodeValue)) {
                  useFormat = "EAN13"
                } else if (barcodeLength === 12 && /^\d{12}$/.test(barcodeValue)) {
                  useFormat = "EAN12"
                } else if (barcodeLength === 8 && /^\d{8}$/.test(barcodeValue)) {
                  useFormat = "EAN8"
                }
                
                try {
                  JsBarcode(svgElement, barcodeValue, {
                    format: useFormat,
                    width: 2,
                    height: 80,
                    displayValue: true,
                    fontSize: 16,
                    margin: 10,
                    background: "#ffffff",
                    lineColor: "#000000",
                  })
                } catch (formatError: any) {
                  console.warn(`${useFormat} failed, trying CODE128:`, formatError)
                  if (useFormat !== "CODE128") {
                    JsBarcode(svgElement, barcodeValue, {
                      format: "CODE128",
                      width: 2,
                      height: 80,
                      displayValue: true,
                      fontSize: 16,
                      margin: 10,
                      background: "#ffffff",
                      lineColor: "#000000",
                    })
                  } else {
                    throw formatError
                  }
                }
              } catch (barcodeError: any) {
                console.error("Error rendering barcode:", barcodeError)
                svgElement.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="#666" font-size="14">Error: ${barcodeError.message || "No se pudo generar"}</text>`
              }
            } else {
              setTimeout(checkAndGenerate, 100)
            }
          }
          
          setTimeout(checkAndGenerate, 200)
        } catch (error) {
          console.error("Error loading jsbarcode:", error)
        }
      }
      generateBarcode()
    } else {
      const svgElement = document.getElementById("barcode-svg")
      if (svgElement) {
        svgElement.innerHTML = ""
      }
    }
  }, [showBarcodeDialog, createdProduct])

  const handleSaveProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.category) {
      toast({
        title: "Campos requeridos",
        description: "Completa todos los campos obligatorios",
        variant: "destructive",
      })
      return
    }

    if (newProduct.hasVariants && newVariants.length === 0) {
      toast({
        title: "Variantes requeridas",
        description: "Agrega al menos una variante para productos con variantes",
        variant: "destructive",
      })
      return
    }

    if (!newProduct.hasVariants && !newProduct.stock) {
      toast({
        title: "Stock requerido",
        description: "El stock es obligatorio para productos sin variantes",
        variant: "destructive",
      })
      return
    }

    try {
      const stockValue = newProduct.hasVariants ? 0 : (newProduct.stock ? parseInt(newProduct.stock) || 0 : 0)
      const created = await createProduct({
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        stock: stockValue,
        category: newProduct.category,
        description: newProduct.description || undefined,
        barcode: newProduct.barcode || undefined,
        active: newProduct.active !== undefined ? newProduct.active : true,
        hasVariants: newProduct.hasVariants !== undefined ? newProduct.hasVariants : false,
        variants: newProduct.hasVariants && newVariants.length > 0 ? newVariants.map(v => ({
          name: v.name,
          value: v.value,
          priceModifier: parseFloat(v.priceModifier) || 0,
          stock: parseInt(v.stock) || 0,
        } as Omit<ProductVariant, "id" | "productId">)) : undefined,
      })
      setCreatedProduct(created)
      setShowBarcodeDialog(true)
      toast({
        title: "Producto guardado",
        description: "El producto ha sido agregado exitosamente",
      })
      setNewProduct({ name: "", price: "", stock: "", category: "", description: "", barcode: "", active: true, hasVariants: false })
      setNewVariants([])
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el producto",
        variant: "destructive",
      })
    }
  }

  const handleEditProduct = (product: any) => {
    setEditingProduct({
      ...product,
      price: product.price.toString(),
      stock: product.stock.toString(),
    })
    setEditingVariants(product.variants || [])
    setShowEditDialog(true)
  }

  const handleUpdateProduct = async () => {
    if (!editingProduct || !editingProduct.name || !editingProduct.price || !editingProduct.category) {
      toast({
        title: "Campos requeridos",
        description: "Completa todos los campos obligatorios",
        variant: "destructive",
      })
      return
    }

    if (editingProduct.hasVariants && editingVariants.length === 0) {
      toast({
        title: "Variantes requeridas",
        description: "Agrega al menos una variante para productos con variantes",
        variant: "destructive",
      })
      return
    }

    if (!editingProduct.hasVariants && !editingProduct.stock) {
      toast({
        title: "Stock requerido",
        description: "El stock es obligatorio para productos sin variantes",
        variant: "destructive",
      })
      return
    }

    try {
      await updateProduct(editingProduct.id, {
        name: editingProduct.name,
        price: parseFloat(editingProduct.price),
        stock: editingProduct.hasVariants ? 0 : parseInt(editingProduct.stock),
        category: editingProduct.category,
        description: editingProduct.description,
        barcode: editingProduct.barcode || undefined,
        active: editingProduct.active,
        hasVariants: editingProduct.hasVariants,
        variants: editingProduct.hasVariants ? editingVariants.map(v => ({
          id: v.id,
          productId: editingProduct.id,
          name: v.name,
          value: v.value,
          priceModifier: v.priceModifier,
          stock: v.stock,
          barcode: v.barcode,
        })) : [],
      })
      toast({
        title: "Producto actualizado",
        description: "El producto ha sido actualizado exitosamente",
      })
      setShowEditDialog(false)
      setEditingProduct(null)
      setEditingVariants([])
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el producto",
        variant: "destructive",
      })
    }
  }

  const addNewVariant = () => {
    setNewVariants([...newVariants, { name: "Talla", value: "", priceModifier: "0", stock: "0" }])
  }

  const removeNewVariant = (index: number) => {
    setNewVariants(newVariants.filter((_, i) => i !== index))
  }

  const updateNewVariant = (index: number, field: string, value: string) => {
    const updated = [...newVariants]
    updated[index] = { ...updated[index], [field]: value }
    setNewVariants(updated)
  }

  const addEditingVariant = () => {
    setEditingVariants([...editingVariants, { name: "Talla", value: "", priceModifier: 0, stock: 0 }])
  }

  const removeEditingVariant = (index: number) => {
    setEditingVariants(editingVariants.filter((_, i) => i !== index))
  }

  const updateEditingVariant = (index: number, field: string, value: any) => {
    const updated = [...editingVariants]
    updated[index] = { ...updated[index], [field]: value }
    setEditingVariants(updated)
  }

  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      await deleteProduct(id)
      toast({
        title: "Producto eliminado",
        description: `${name} ha sido eliminado`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Alert className="mb-4">
        <Info className="h-4 w-4" />
        <AlertTitle>Información</AlertTitle>
        <AlertDescription>
          Puedes agregar, editar y eliminar productos. El stock se actualiza automáticamente con cada venta.
        </AlertDescription>
      </Alert>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Productos</h2>
          <p className="text-muted-foreground">Administra tu inventario de productos</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configuración
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Configuración de Productos</SheetTitle>
                <SheetDescription>
                  Ajusta las preferencias de gestión de productos
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notificaciones de stock bajo</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibe alertas cuando el stock sea bajo
                    </p>
                  </div>
                  <Switch
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Guardado automático</Label>
                    <p className="text-sm text-muted-foreground">
                      Guarda cambios automáticamente
                    </p>
                  </div>
                  <Switch
                    checked={autoSave}
                    onCheckedChange={setAutoSave}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Producto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Agregar Producto</DialogTitle>
                <DialogDescription>
                  Completa la información del nuevo producto
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="product-name">Nombre</Label>
                  <Input
                    id="product-name"
                    placeholder="Nombre del producto"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    onFocus={(e) => {
                      onFocusedInputChange?.(e.target)
                      onShowKeyboard?.()
                    }}
                  />
                </div>
                <div className={newProduct.hasVariants ? "space-y-2" : "grid grid-cols-2 gap-4"}>
                  <div className="space-y-2">
                    <Label htmlFor="product-price">Precio ($)</Label>
                    <Input
                      id="product-price"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      onFocus={(e) => {
                        onFocusedInputChange?.(e.target)
                        onShowKeyboard?.()
                      }}
                    />
                  </div>
                  {!newProduct.hasVariants && (
                    <div className="space-y-2">
                      <Label htmlFor="product-stock">Stock</Label>
                      <Input
                        id="product-stock"
                        type="number"
                        placeholder="0"
                        value={newProduct.stock}
                        onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                        onFocus={(e) => {
                          onFocusedInputChange?.(e.target)
                          onShowKeyboard?.()
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product-category">Categoría</Label>
                  <Select
                    value={newProduct.category}
                    onValueChange={(value) => setNewProduct({ ...newProduct, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Electrónicos">Electrónicos</SelectItem>
                      <SelectItem value="Accesorios">Accesorios</SelectItem>
                      <SelectItem value="Audio">Audio</SelectItem>
                      <SelectItem value="Software">Software</SelectItem>
                      <SelectItem value="Ropa">Ropa</SelectItem>
                      <SelectItem value="Calzado">Calzado</SelectItem>
                      <SelectItem value="Accesorios Moda">Accesorios Moda</SelectItem>
                      <SelectItem value="Otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product-description">Descripción</Label>
                  <Textarea
                    id="product-description"
                    placeholder="Descripción del producto..."
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product-barcode">Código de Barras (opcional, se genera automáticamente si está vacío)</Label>
                  <Input
                    id="product-barcode"
                    placeholder="Dejar vacío para generar automáticamente"
                    value={newProduct.barcode || ""}
                    onChange={(e) => setNewProduct({ ...newProduct, barcode: e.target.value })}
                    onFocus={(e) => {
                      onFocusedInputChange?.(e.target)
                      onShowKeyboard?.()
                    }}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="product-active"
                    checked={newProduct.active}
                    onCheckedChange={(checked) => setNewProduct({ ...newProduct, active: checked as boolean })}
                  />
                  <Label htmlFor="product-active" className="cursor-pointer">Producto activo</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setNewProduct({ name: "", price: "", stock: "", category: "", description: "", barcode: "", active: true, hasVariants: false })
                  setNewVariants([])
                }}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveProduct} disabled={loading}>
                  {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Guardar Producto
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Inventario</CardTitle>
              <CardDescription>Lista completa de productos</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar..."
                  className="pl-8 w-64"
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <Button variant="outline" size="icon" onClick={loadProducts}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Código Barras</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.id}</TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell className="font-mono text-xs">{product.barcode || "N/A"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.category}</Badge>
                  </TableCell>
                  <TableCell>${product.price.toFixed(2)}</TableCell>
                  <TableCell>
                    {product.hasVariants ? (
                      <Badge variant="outline">
                        {product.variants?.reduce((sum, v) => sum + v.stock, 0) || 0} total
                      </Badge>
                    ) : (
                      <Badge variant={product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive"}>
                        {product.stock}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditProduct(product)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. El producto será eliminado permanentemente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteProduct(product.id, product.name)}>
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Producto</DialogTitle>
            <DialogDescription>
              Modifica la información del producto
            </DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-product-name">Nombre</Label>
                <Input
                  id="edit-product-name"
                  placeholder="Nombre del producto"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className={editingProduct.hasVariants ? "space-y-2" : "grid grid-cols-2 gap-4"}>
                <div className="space-y-2">
                  <Label htmlFor="edit-product-price">Precio ($)</Label>
                  <Input
                    id="edit-product-price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    onFocus={(e) => {
                      onFocusedInputChange?.(e.target)
                      onShowKeyboard?.()
                    }}
                  />
                </div>
                {!editingProduct.hasVariants && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-product-stock">Stock</Label>
                    <Input
                      id="edit-product-stock"
                      type="number"
                      placeholder="0"
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                      onFocus={(e) => {
                        onFocusedInputChange?.(e.target)
                        onShowKeyboard?.()
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-product-category">Categoría</Label>
                <Select
                  value={editingProduct.category}
                  onValueChange={(value) => setEditingProduct({ ...editingProduct, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Electrónicos">Electrónicos</SelectItem>
                    <SelectItem value="Accesorios">Accesorios</SelectItem>
                    <SelectItem value="Audio">Audio</SelectItem>
                    <SelectItem value="Software">Software</SelectItem>
                    <SelectItem value="Ropa">Ropa</SelectItem>
                    <SelectItem value="Calzado">Calzado</SelectItem>
                    <SelectItem value="Accesorios Moda">Accesorios Moda</SelectItem>
                    <SelectItem value="Otros">Otros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-product-description">Descripción</Label>
                <Textarea
                  id="edit-product-description"
                  placeholder="Descripción del producto..."
                  value={editingProduct.description || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-product-barcode">Código de Barras</Label>
                <Input
                  id="edit-product-barcode"
                  placeholder="Código de barras"
                  value={editingProduct.barcode || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-product-active"
                  checked={editingProduct.active}
                  onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, active: checked as boolean })}
                />
                <Label htmlFor="edit-product-active" className="cursor-pointer">Producto activo</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-product-variants"
                  checked={editingProduct.hasVariants}
                  onCheckedChange={(checked) => {
                    setEditingProduct({ ...editingProduct, hasVariants: checked as boolean })
                    if (!checked) {
                      setEditingVariants([])
                    }
                  }}
                />
                <Label htmlFor="edit-product-variants" className="cursor-pointer">Tiene variantes (tallas, colores, etc.)</Label>
              </div>
              {editingProduct.hasVariants && (
                <div className="space-y-3 border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <Label>Variantes</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addEditingVariant}>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Variante
                    </Button>
                  </div>
                  {editingVariants.map((variant, index) => (
                    <div key={index} className="grid grid-cols-5 gap-2 items-end">
                      <div className="space-y-1">
                        <Label className="text-xs">Tipo</Label>
                        <Select
                          value={variant.name}
                          onValueChange={(value) => updateEditingVariant(index, "name", value)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Talla">Talla</SelectItem>
                            <SelectItem value="Color">Color</SelectItem>
                            <SelectItem value="Talla/Color">Talla/Color</SelectItem>
                            <SelectItem value="Modelo">Modelo</SelectItem>
                            <SelectItem value="Otro">Otro</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Valor</Label>
                        <Input
                          placeholder="S, M, L..."
                          value={variant.value}
                          onChange={(e) => updateEditingVariant(index, "value", e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Mod. Precio</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0"
                          value={variant.priceModifier.toString()}
                          onChange={(e) => updateEditingVariant(index, "priceModifier", parseFloat(e.target.value) || 0)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Stock</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={variant.stock.toString()}
                          onChange={(e) => updateEditingVariant(index, "stock", parseInt(e.target.value) || 0)}
                          className="h-9"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => removeEditingVariant(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowEditDialog(false)
              setEditingProduct(null)
              setEditingVariants([])
            }}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateProduct} disabled={loading}>
              {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
              Actualizar Producto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showBarcodeDialog} onOpenChange={setShowBarcodeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Código de Barras Generado</DialogTitle>
            <DialogDescription>
              Código de barras para: {createdProduct?.name}
            </DialogDescription>
          </DialogHeader>
          {createdProduct?.barcode && (
            <div className="space-y-4 py-4">
              <div className="border-2 border-gray-300 rounded-lg p-6 bg-white">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="text-center mb-4">
                    <p className="text-sm font-medium text-gray-600 mb-2">{createdProduct.name}</p>
                    <div className="font-mono text-2xl font-bold tracking-wider text-gray-900">
                      {createdProduct.barcode}
                    </div>
                  </div>
                  <div 
                    id="barcode-display" 
                    className="flex items-center justify-center bg-white p-4 rounded border w-full"
                    style={{ minHeight: "120px" }}
                  >
                    <svg id="barcode-svg" className="max-w-full h-auto" style={{ width: "100%", height: "auto" }}></svg>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    const printWindow = window.open("", "_blank")
                    if (!printWindow) return
                    
                    const barcodeSvg = document.getElementById("barcode-svg")?.outerHTML || ""
                    
                    printWindow.document.write(`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>Código de Barras - ${createdProduct.name}</title>
                          <style>
                            @page {
                              size: A4;
                              margin: 20mm;
                            }
                            body {
                              font-family: Arial, sans-serif;
                              display: flex;
                              flex-direction: column;
                              align-items: center;
                              justify-content: center;
                              min-height: 100vh;
                              margin: 0;
                              padding: 20px;
                            }
                            .barcode-container {
                              text-align: center;
                              padding: 20px;
                            }
                            .product-name {
                              font-size: 18pt;
                              font-weight: bold;
                              margin-bottom: 10px;
                            }
                            .barcode-number {
                              font-family: monospace;
                              font-size: 16pt;
                              margin-bottom: 20px;
                            }
                            svg {
                              max-width: 100%;
                              height: auto;
                            }
                          </style>
                        </head>
                        <body>
                          <div class="barcode-container">
                            <div class="product-name">${createdProduct.name}</div>
                            <div class="barcode-number">${createdProduct.barcode}</div>
                            ${barcodeSvg}
                          </div>
                        </body>
                      </html>
                    `)
                    printWindow.document.close()
                    setTimeout(() => {
                      printWindow.print()
                      printWindow.onafterprint = () => printWindow.close()
                    }, 250)
                  }}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Imprimir
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    const barcodeSvg = document.getElementById("barcode-svg")
                    if (!barcodeSvg) return
                    
                    const svgData = new XMLSerializer().serializeToString(barcodeSvg)
                    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
                    const url = URL.createObjectURL(svgBlob)
                    const link = document.createElement("a")
                    link.href = url
                    link.download = `codigo-barras-${createdProduct.barcode}.svg`
                    link.click()
                    URL.revokeObjectURL(url)
                    
                    toast({
                      title: "Código de barras exportado",
                      description: "El archivo SVG ha sido descargado",
                    })
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar SVG
                </Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => {
              setShowBarcodeDialog(false)
              setCreatedProduct(null)
            }}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

