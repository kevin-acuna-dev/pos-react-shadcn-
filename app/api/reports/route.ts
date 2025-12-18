import { NextResponse } from "next/server"
import { getSales, getProducts, getCustomers } from "@/lib/data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type") || "summary"
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")
  
  const sales = getSales()
  const products = getProducts()
  const customers = getCustomers()
  
  let filteredSales = sales
  
  if (startDate && endDate) {
    filteredSales = sales.filter(sale => {
      const saleDate = new Date(sale.date)
      return saleDate >= new Date(startDate) && saleDate <= new Date(endDate)
    })
  }
  
  switch (type) {
    case "summary":
      const totalSales = filteredSales.reduce((sum, s) => sum + s.total, 0)
      const totalTransactions = filteredSales.length
      const avgTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0
      const totalItems = filteredSales.reduce((sum, s) => sum + s.items.reduce((itemSum: number, item: any) => itemSum + item.quantity, 0), 0)
      
      return NextResponse.json({
        totalSales,
        totalTransactions,
        avgTicket,
        totalItems,
        totalCustomers: customers.length,
        totalProducts: products.length,
      })
      
    case "sales":
      return NextResponse.json(filteredSales)
      
    case "topProducts":
      const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {}
      
      filteredSales.forEach(sale => {
        sale.items.forEach((item: any) => {
          if (!productSales[item.productId]) {
            productSales[item.productId] = {
              name: item.productName,
              quantity: 0,
              revenue: 0,
            }
          }
          productSales[item.productId].quantity += item.quantity
          productSales[item.productId].revenue += item.subtotal
        })
      })
      
      const topProducts = Object.values(productSales)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10)
      
      return NextResponse.json(topProducts)
      
    case "daily":
      const dailySales: Record<string, number> = {}
      
      filteredSales.forEach(sale => {
        const date = new Date(sale.date).toISOString().split("T")[0]
        dailySales[date] = (dailySales[date] || 0) + sale.total
      })
      
      return NextResponse.json(dailySales)
      
    default:
      return NextResponse.json({ error: "Tipo de reporte inválido" }, { status: 400 })
  }
}

