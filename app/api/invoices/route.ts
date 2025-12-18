import { NextResponse } from "next/server"
import { getSales, getSale } from "@/lib/data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  
  if (id) {
    const sale = getSale(id)
    if (!sale) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 })
    }
    
    const invoice = {
      id: sale.id,
      invoiceNumber: `INV-${sale.id}`,
      date: sale.date,
      customer: sale.customer || "Cliente General",
      items: sale.items,
      subtotal: sale.subtotal,
      tax: sale.tax,
      total: sale.total,
      paymentMethod: sale.paymentMethod,
      status: sale.status,
    }
    
    return NextResponse.json(invoice)
  }
  
  const sales = getSales()
  const invoices = sales.map(sale => ({
    id: sale.id,
    invoiceNumber: `INV-${sale.id}`,
    date: sale.date,
    customer: sale.customer || "Cliente General",
    total: sale.total,
    status: sale.status,
  }))
  
  return NextResponse.json(invoices)
}

