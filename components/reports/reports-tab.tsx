"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useSales } from "@/hooks/use-sales"
import { useCustomers } from "@/hooks/use-customers"
import { DollarSign, TrendingUp, Users, Package } from "lucide-react"

export function ReportsTab() {
  const { sales } = useSales()
  const { customers } = useCustomers()

  const totalSales = sales.reduce((sum, s) => sum + s.total, 0)
  const avgSale = sales.length > 0 ? totalSales / sales.length : 0
  const totalCustomers = customers.length
  const totalItems = sales.reduce((sum, s) => sum + s.items.reduce((itemSum: number, item: any) => itemSum + item.quantity, 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reportes y Estadísticas</h2>
        <p className="text-muted-foreground">Análisis completo de tu negocio</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventas Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Total acumulado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${sales.length > 0 ? avgSale.toFixed(2) : "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">Promedio por venta</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Clientes registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Productos vendidos</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumen de Ventas</CardTitle>
          <CardDescription>Estadísticas generales del negocio</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total de Ventas:</span>
              <span className="font-semibold">{sales.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ingresos Totales:</span>
              <span className="font-semibold">${totalSales.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ticket Promedio:</span>
              <span className="font-semibold">
                ${sales.length > 0 ? avgSale.toFixed(2) : "0.00"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Clientes Activos:</span>
              <span className="font-semibold">{totalCustomers}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

