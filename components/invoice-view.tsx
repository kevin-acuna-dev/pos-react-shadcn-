"use client"

import { useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Printer, Download, X } from "lucide-react"

interface InvoiceItem {
  productId: string
  productName: string
  variantId?: string
  variantInfo?: string
  quantity: number
  price: number
  subtotal: number
}

interface Invoice {
  id: string
  invoiceNumber: string
  date: string
  customer: string
  items: InvoiceItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: string
  status: string
  notes?: string
}

interface InvoiceViewProps {
  invoice: Invoice
  onClose: () => void
  onPrint?: () => void
}

export function InvoiceView({ invoice, onClose, onPrint }: InvoiceViewProps) {
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    if (onPrint) {
      onPrint()
      return
    }

    const printContent = printRef.current
    if (!printContent) return

    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      window.print()
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Factura ${invoice.invoiceNumber}</title>
          <meta charset="UTF-8">
          <style>
            @page {
              size: A4;
              margin: 15mm;
            }
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              font-size: 11pt;
              line-height: 1.6;
              color: #1a1a1a;
              background: #fff;
            }
            .invoice-container {
              max-width: 800px;
              margin: 0 auto;
              padding: 25px;
            }
            .invoice-header {
              border-bottom: 3px solid #1a1a1a;
              padding-bottom: 20px;
              margin-bottom: 25px;
            }
            .invoice-number {
              font-size: 20pt;
              font-weight: 700;
              text-align: center;
              letter-spacing: 1px;
              margin-bottom: 20px;
              color: #1a1a1a;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 25px;
            }
            .company-info {
              flex: 1;
            }
            .company-info h2 {
              font-size: 16pt;
              font-weight: 700;
              margin-bottom: 8px;
              color: #1a1a1a;
            }
            .company-info p {
              font-size: 9.5pt;
              line-height: 1.8;
              color: #4a4a4a;
            }
            .invoice-info {
              flex: 1;
              text-align: right;
            }
            .invoice-info h3 {
              font-size: 12pt;
              font-weight: 600;
              margin-bottom: 8px;
              color: #1a1a1a;
            }
            .invoice-info p {
              font-size: 9.5pt;
              line-height: 1.8;
              color: #4a4a4a;
            }
            .invoice-details {
              background-color: #f8f9fa;
              padding: 12px 15px;
              border-radius: 4px;
              margin-bottom: 20px;
            }
            .invoice-details p {
              font-size: 9.5pt;
              margin: 3px 0;
            }
            .products-section {
              margin: 25px 0;
            }
            .section-title {
              font-size: 12pt;
              font-weight: 600;
              margin-bottom: 12px;
              color: #1a1a1a;
              border-bottom: 2px solid #e0e0e0;
              padding-bottom: 5px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 15px 0;
            }
            thead {
              background-color: #1a1a1a;
              color: #fff;
            }
            th {
              padding: 12px 10px;
              text-align: left;
              font-weight: 600;
              font-size: 10pt;
              border: 1px solid #1a1a1a;
            }
            th.text-center {
              text-align: center;
            }
            th.text-right {
              text-align: right;
            }
            tbody tr {
              border-bottom: 1px solid #e0e0e0;
            }
            tbody tr:hover {
              background-color: #f8f9fa;
            }
            td {
              padding: 12px 10px;
              font-size: 10pt;
              border: 1px solid #e0e0e0;
            }
            .product-name {
              font-weight: 500;
              color: #1a1a1a;
            }
            .product-variant {
              font-size: 9pt;
              color: #6b6b6b;
              font-style: italic;
              margin-top: 3px;
            }
            .text-right {
              text-align: right;
            }
            .text-center {
              text-align: center;
            }
            .totals-section {
              margin-top: 30px;
              display: flex;
              justify-content: flex-end;
            }
            .totals-table {
              width: 320px;
              border: 2px solid #1a1a1a;
            }
            .totals-table tr {
              border: none;
            }
            .totals-table td {
              border: none;
              padding: 8px 15px;
              font-size: 10pt;
            }
            .totals-table td:first-child {
              font-weight: 500;
            }
            .subtotal-row td {
              border-top: 1px solid #e0e0e0;
              padding-top: 12px;
            }
            .tax-row td {
              padding-top: 8px;
            }
            .total-row {
              background-color: #1a1a1a;
              color: #fff;
            }
            .total-row td {
              font-weight: 700;
              font-size: 12pt;
              padding: 12px 15px;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 2px solid #e0e0e0;
            }
            .payment-info {
              display: flex;
              justify-content: space-between;
              flex-wrap: wrap;
              gap: 20px;
            }
            .payment-info div {
              flex: 1;
              min-width: 200px;
            }
            .payment-info p {
              font-size: 9.5pt;
              margin: 5px 0;
              color: #4a4a4a;
            }
            .payment-info strong {
              color: #1a1a1a;
              font-weight: 600;
            }
            .badge {
              display: inline-block;
              padding: 3px 8px;
              border-radius: 3px;
              font-size: 8.5pt;
              font-weight: 500;
            }
            .badge-completed {
              background-color: #d4edda;
              color: #155724;
            }
            .badge-pending {
              background-color: #fff3cd;
              color: #856404;
            }
            .badge-cancelled {
              background-color: #f8d7da;
              color: #721c24;
            }
            .notes-section {
              margin-top: 25px;
              padding: 12px;
              background-color: #f8f9fa;
              border-left: 3px solid #1a1a1a;
              border-radius: 3px;
            }
            .notes-section p {
              font-size: 9.5pt;
              color: #4a4a4a;
            }
            @media print {
              .no-print {
                display: none;
              }
              body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
              .invoice-container {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="invoice-header">
              <div class="invoice-number">FACTURA DE VENTA ${invoice.invoiceNumber}</div>
              <div class="header">
                <div class="company-info">
                  <h2>Mi Empresa S.A.S.</h2>
                  <p>
                    NIT: 900123456-7<br>
                    Carrera 15 #93-47<br>
                    Bogotá, Colombia<br>
                    Tel: +57 1 234 5678
                  </p>
                </div>
                <div class="invoice-info">
                  <h3>Datos del Cliente</h3>
                  <p>${invoice.customer || "Cliente General"}</p>
                </div>
              </div>
              <div class="invoice-details">
                <p><strong>Número de Factura:</strong> ${invoice.invoiceNumber}</p>
                <p><strong>Fecha de Emisión:</strong> ${new Date(invoice.date).toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" })}</p>
                <p><strong>Fecha de Venta:</strong> ${new Date(invoice.date).toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            </div>

            <div class="products-section">
              <div class="section-title">Detalle de Productos y Servicios</div>
              <table>
                <thead>
                  <tr>
                    <th style="width: 45%;">Descripción</th>
                    <th class="text-center" style="width: 15%;">Cantidad</th>
                    <th class="text-right" style="width: 20%;">Precio Unitario</th>
                    <th class="text-right" style="width: 20%;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${invoice.items.map((item, index) => `
                    <tr>
                      <td>
                        <div class="product-name">${item.productName}</div>
                        ${item.variantInfo ? `<div class="product-variant">${item.variantInfo}</div>` : ""}
                      </td>
                      <td class="text-center">${item.quantity}</td>
                      <td class="text-right">$${item.price.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td class="text-right">$${item.subtotal.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <div class="totals-section">
              <table class="totals-table">
                <tr class="subtotal-row">
                  <td>Subtotal:</td>
                  <td class="text-right">$${invoice.subtotal.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
                <tr class="tax-row">
                  <td>IVA (19%):</td>
                  <td class="text-right">$${invoice.tax.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
                <tr class="total-row">
                  <td>TOTAL A PAGAR:</td>
                  <td class="text-right">$${invoice.total.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
              </table>
            </div>

            <div class="footer">
              <div class="payment-info">
                <div>
                  <p><strong>Método de Pago:</strong></p>
                  <p>${invoice.paymentMethod}</p>
                </div>
                <div>
                  <p><strong>Estado:</strong></p>
                  <p>
                    <span class="badge badge-${invoice.status === "completed" ? "completed" : invoice.status === "pending" ? "pending" : "cancelled"}">
                      ${invoice.status === "completed" ? "Completada" : invoice.status === "pending" ? "Pendiente" : "Cancelada"}
                    </span>
                  </p>
                </div>
              </div>
              ${invoice.notes ? `
                <div class="notes-section">
                  <p><strong>Notas:</strong></p>
                  <p>${invoice.notes}</p>
                </div>
              ` : ""}
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #e0e0e0; text-align: center; font-size: 8.5pt; color: #6b6b6b;">
                <p>Esta factura es un documento legal. Conserva este comprobante para tus registros.</p>
                <p style="margin-top: 5px;">Gracias por tu compra</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    
    setTimeout(() => {
      printWindow.print()
      printWindow.onafterprint = () => {
        printWindow.close()
      }
    }, 250)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto" ref={printRef}>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Factura {invoice.invoiceNumber}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Información de la Empresa</h3>
              <p className="text-sm text-muted-foreground">
                Mi Empresa S.A.S.<br />
                NIT: 900123456-7<br />
                Carrera 15 #93-47<br />
                Bogotá, Colombia
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Cliente</h3>
              <p className="text-sm text-muted-foreground">
                {invoice.customer}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Fecha: {new Date(invoice.date).toLocaleDateString("es-CO")}<br />
                Factura: {invoice.invoiceNumber}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-3">Detalle de Productos</h3>
            <div className="border rounded-lg">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 text-sm font-semibold">Producto</th>
                    <th className="text-center p-3 text-sm font-semibold">Cantidad</th>
                    <th className="text-right p-3 text-sm font-semibold">Precio</th>
                    <th className="text-right p-3 text-sm font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="p-3 text-sm">
                        {item.productName}
                        {item.variantInfo && (
                          <span className="text-xs text-muted-foreground block">{item.variantInfo}</span>
                        )}
                      </td>
                      <td className="p-3 text-sm text-center">{item.quantity}</td>
                      <td className="p-3 text-sm text-right">${item.price.toFixed(2)}</td>
                      <td className="p-3 text-sm text-right font-semibold">${item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>${invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IVA (19%):</span>
                <span>${invoice.tax.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>${invoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              <p className="text-sm text-muted-foreground">
                Método de pago: <Badge variant="outline">{invoice.paymentMethod}</Badge>
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Estado: <Badge>{invoice.status}</Badge>
              </p>
            </div>
            <Button onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimir Factura
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

