"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { VirtualKeyboard } from "@/components/virtual-keyboard"
import { MainLayout } from "@/components/layout/main-layout"
import { POSTab } from "@/components/pos/pos-tab"
import { ProductsTab } from "@/components/products/products-tab"
import { CustomersTab } from "@/components/customers/customers-tab"
import { SalesTab } from "@/components/sales/sales-tab"
import { ReportsTab } from "@/components/reports/reports-tab"
import { InventoryTab } from "@/components/inventory/inventory-tab"
import { useKeyboard } from "@/hooks/use-keyboard"
import { 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart3,
  Receipt,
  Warehouse
} from "lucide-react"

export default function Home() {
  const [activeTab, setActiveTab] = useState("pos")
  const { 
    showKeyboard, 
    setShowKeyboard, 
    setFocusedInput,
    handleKeyboardKey,
    handleKeyboardBackspace 
  } = useKeyboard()

  return (
    <MainLayout
      showKeyboard={showKeyboard}
      onToggleKeyboard={() => setShowKeyboard(!showKeyboard)}
    >
      {showKeyboard && (
        <div className="border-b bg-muted/50 p-4 mb-6">
          <div className="container mx-auto">
            <VirtualKeyboard
              onKeyPress={handleKeyboardKey}
              onBackspace={handleKeyboardBackspace}
              onClose={() => setShowKeyboard(false)}
            />
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 md:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 h-auto">
          <TabsTrigger value="pos" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Punto de Venta</span>
            <span className="sm:hidden">POS</span>
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <Package className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Productos</span>
            <span className="sm:hidden">Prod.</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <Warehouse className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Inventario</span>
            <span className="sm:hidden">Inv.</span>
          </TabsTrigger>
          <TabsTrigger value="customers" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Clientes</span>
            <span className="sm:hidden">Client.</span>
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <Receipt className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Ventas</span>
            <span className="sm:hidden">Vent.</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Reportes</span>
            <span className="sm:hidden">Rep.</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pos">
          <POSTab
            onFocusedInputChange={setFocusedInput}
            onShowKeyboard={() => setShowKeyboard(true)}
          />
        </TabsContent>

        <TabsContent value="products">
          <ProductsTab
            onFocusedInputChange={setFocusedInput}
            onShowKeyboard={() => setShowKeyboard(true)}
          />
        </TabsContent>

        <TabsContent value="inventory">
          <InventoryTab />
        </TabsContent>

        <TabsContent value="customers">
          <CustomersTab
            onFocusedInputChange={setFocusedInput}
            onShowKeyboard={() => setShowKeyboard(true)}
          />
        </TabsContent>

        <TabsContent value="sales">
          <SalesTab />
        </TabsContent>

        <TabsContent value="reports">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </MainLayout>
  )
}
