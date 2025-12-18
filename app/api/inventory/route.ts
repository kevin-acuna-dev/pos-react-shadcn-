import { NextResponse } from "next/server"
import { getProducts, updateProduct, getProduct } from "@/lib/data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lowStock = searchParams.get("lowStock")
  
  const products = getProducts()
  
  if (lowStock === "true") {
    const lowStockProducts = products.filter(p => p.stock < 10 && p.active)
    return NextResponse.json(lowStockProducts)
  }
  
  const inventory = products.map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    stock: p.stock,
    price: p.price,
    status: p.stock === 0 ? "out" : p.stock < 10 ? "low" : "ok"
  }))
  
  return NextResponse.json(inventory)
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { productId, quantity, operation } = body
    
    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: "ProductId y quantity requeridos" }, { status: 400 })
    }
    
    const product = getProduct(productId)
    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
    }
    
    let newStock = product.stock
    if (operation === "add") {
      newStock = product.stock + quantity
    } else if (operation === "subtract") {
      newStock = Math.max(0, product.stock - quantity)
    } else if (operation === "set") {
      newStock = quantity
    } else {
      return NextResponse.json({ error: "Operación inválida" }, { status: 400 })
    }
    
    const updated = updateProduct(productId, { stock: newStock })
    if (!updated) {
      return NextResponse.json({ error: "Error al actualizar stock" }, { status: 500 })
    }
    
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar inventario" }, { status: 500 })
  }
}

