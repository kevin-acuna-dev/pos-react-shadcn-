"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCustomers } from "@/hooks/use-customers"
import { api } from "@/lib/services/api"
import { useToast } from "@/components/ui/use-toast"
import { InvoiceView } from "@/components/invoice-view"
import { Plus, RefreshCw, Edit, Receipt, MoreHorizontal, FileText, X } from "lucide-react"
import { Sale } from "@/types"

interface CustomersTabProps {
  onFocusedInputChange?: (input: HTMLInputElement | null) => void
  onShowKeyboard?: () => void
}

export function CustomersTab({ onFocusedInputChange, onShowKeyboard }: CustomersTabProps) {
  const { customers, loading, createCustomer, updateCustomer } = useCustomers()
  const [newCustomer, setNewCustomer] = useState({ name: "", email: "", phone: "" })
  const [editingCustomer, setEditingCustomer] = useState<any>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [customerSales, setCustomerSales] = useState<Sale[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<{ id: string; name: string } | null>(null)
  const [showSalesDialog, setShowSalesDialog] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [loadingSales, setLoadingSales] = useState(false)
  const { toast } = useToast()

  const handleSaveCustomer = async () => {
    if (!newCustomer.name || !newCustomer.email || !newCustomer.phone) {
      toast({
        title: "Campos requeridos",
        description: "Completa todos los campos",
        variant: "destructive",
      })
      return
    }

    try {
      await createCustomer(newCustomer)
      toast({
        title: "Cliente guardado",
        description: "El cliente ha sido registrado exitosamente",
      })
      setNewCustomer({ name: "", email: "", phone: "" })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el cliente",
        variant: "destructive",
      })
    }
  }

  const handleEditCustomer = (customer: any) => {
    setEditingCustomer(customer)
    setShowEditDialog(true)
  }

  const handleUpdateCustomer = async () => {
    if (!editingCustomer || !editingCustomer.name || !editingCustomer.email || !editingCustomer.phone) {
      toast({
        title: "Campos requeridos",
        description: "Completa todos los campos",
        variant: "destructive",
      })
      return
    }

    try {
      await updateCustomer(editingCustomer.id, {
        name: editingCustomer.name,
        email: editingCustomer.email,
        phone: editingCustomer.phone,
      })
      toast({
        title: "Cliente actualizado",
        description: "El cliente ha sido actualizado exitosamente",
      })
      setShowEditDialog(false)
      setEditingCustomer(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el cliente",
        variant: "destructive",
      })
    }
  }

  const handleViewPurchases = async (customerId: string, customerName: string) => {
    setSelectedCustomer({ id: customerId, name: customerName })
    setLoadingSales(true)
    setShowSalesDialog(true)
    try {
      const sales = await api.sales.getByCustomerId(customerId)
      setCustomerSales(sales)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las compras del cliente",
        variant: "destructive",
      })
    } finally {
      setLoadingSales(false)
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Clientes</h2>
          <p className="text-muted-foreground">Gestiona tu base de clientes</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Cliente</DialogTitle>
              <DialogDescription>
                Registra un nuevo cliente en el sistema
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="customer-name">Nombre</Label>
                <Input
                  id="customer-name"
                  placeholder="Nombre completo"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-email">Email</Label>
                <Input
                  id="customer-email"
                  type="email"
                  placeholder="email@example.com"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-phone">Teléfono</Label>
                <Input
                  id="customer-phone"
                  placeholder="+57 300 000 0000"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewCustomer({ name: "", email: "", phone: "" })}>
                Cancelar
              </Button>
              <Button onClick={handleSaveCustomer} disabled={loading}>
                {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
                Guardar Cliente
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Clientes</CardTitle>
          <CardDescription>Todos los clientes registrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Total Compras</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map(customer => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>${customer.totalPurchases.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditCustomer(customer)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewPurchases(customer.id, customer.name)}>
                          <Receipt className="h-4 w-4 mr-2" />
                          Ver Compras
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showSalesDialog} onOpenChange={setShowSalesDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Compras de {selectedCustomer?.name}</DialogTitle>
            <DialogDescription>
              Historial completo de compras del cliente
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            {loadingSales ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : customerSales.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Este cliente no tiene compras registradas</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Venta</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Método de Pago</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customerSales.map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id}</TableCell>
                      <TableCell>{new Date(sale.date).toLocaleDateString("es-CO")}</TableCell>
                      <TableCell>{sale.items.length} productos</TableCell>
                      <TableCell>
                        <Badge variant="outline">{sale.paymentMethod}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold">${sale.total.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewInvoice(sale.id)}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          Ver Factura
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSalesDialog(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedInvoice && (
        <InvoiceView
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>
              Modifica la información del cliente
            </DialogDescription>
          </DialogHeader>
          {editingCustomer && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-customer-name">Nombre</Label>
                <Input
                  id="edit-customer-name"
                  placeholder="Nombre completo"
                  value={editingCustomer.name}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-customer-email">Email</Label>
                <Input
                  id="edit-customer-email"
                  type="email"
                  placeholder="email@example.com"
                  value={editingCustomer.email}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-customer-phone">Teléfono</Label>
                <Input
                  id="edit-customer-phone"
                  placeholder="+57 300 000 0000"
                  value={editingCustomer.phone}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                  onFocus={(e) => {
                    onFocusedInputChange?.(e.target)
                    onShowKeyboard?.()
                  }}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowEditDialog(false)
              setEditingCustomer(null)
            }}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateCustomer} disabled={loading}>
              {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
              Actualizar Cliente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

