import { NextResponse } from "next/server"
import { getSales, addSale, getSale } from "@/lib/data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  const customerId = searchParams.get("customerId")
  
  if (id) {
    const sale = getSale(id)
    if (!sale) {
      return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 })
    }
    return NextResponse.json(sale)
  }
  
  if (customerId) {
    const { getSalesByCustomer } = await import("@/lib/data")
    const sales = getSalesByCustomer(customerId)
    return NextResponse.json(sales)
  }
  
  const sales = getSales()
  return NextResponse.json(sales)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const sale = addSale(body)
    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Error al crear venta" }, { status: 500 })
  }
}

