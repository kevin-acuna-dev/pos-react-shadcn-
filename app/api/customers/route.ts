import { NextResponse } from "next/server"
import { getCustomers, addCustomer, updateCustomer, getCustomer } from "@/lib/data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  
  if (id) {
    const customer = getCustomer(id)
    if (!customer) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 })
    }
    return NextResponse.json(customer)
  }
  
  const customers = getCustomers()
  return NextResponse.json(customers)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const customer = addCustomer(body)
    return NextResponse.json(customer, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Error al crear cliente" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updates } = body
    const customer = updateCustomer(id, updates)
    if (!customer) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 })
    }
    return NextResponse.json(customer)
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar cliente" }, { status: 500 })
  }
}

