import { useState, useEffect } from "react"
import { api } from "@/lib/services/api"
import { Sale } from "@/types"

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSales = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.sales.getAll()
      setSales(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  const createSale = async (sale: any) => {
    setLoading(true)
    setError(null)
    try {
      const newSale = await api.sales.create(sale)
      await loadSales()
      return newSale
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSales()
  }, [])

  return {
    sales,
    loading,
    error,
    loadSales,
    createSale,
  }
}

