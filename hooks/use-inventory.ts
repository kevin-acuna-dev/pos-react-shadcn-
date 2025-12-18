import { useState, useEffect } from "react"
import { api } from "@/lib/services/api"
import { Product } from "@/types"

export function useInventory() {
  const [inventory, setInventory] = useState<any[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadInventory = async () => {
    setLoading(true)
    setError(null)
    try {
      const [inventoryData, lowStockData] = await Promise.all([
        api.inventory.getAll(),
        api.inventory.getLowStock(),
      ])
      setInventory(inventoryData)
      setLowStockProducts(lowStockData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInventory()
  }, [])

  return {
    inventory,
    lowStockProducts,
    loading,
    error,
    loadInventory,
  }
}

