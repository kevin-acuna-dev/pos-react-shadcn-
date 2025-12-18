import { useState, useEffect } from "react"
import { api } from "@/lib/services/api"
import { Product } from "@/types"

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.products.getAll()
      setProducts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  const createProduct = async (product: Omit<Product, "id">) => {
    setLoading(true)
    setError(null)
    try {
      const newProduct = await api.products.create(product)
      await loadProducts()
      return newProduct
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setLoading(true)
    setError(null)
    try {
      const updated = await api.products.update(id, updates)
      await loadProducts()
      return updated
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (id: string) => {
    setLoading(true)
    setError(null)
    try {
      await api.products.delete(id)
      await loadProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  return {
    products,
    loading,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  }
}

