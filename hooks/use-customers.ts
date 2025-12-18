import { useState, useEffect } from "react"
import { api } from "@/lib/services/api"
import { Customer } from "@/types"

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadCustomers = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.customers.getAll()
      setCustomers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  const createCustomer = async (customer: Omit<Customer, "id" | "totalPurchases">) => {
    setLoading(true)
    setError(null)
    try {
      const newCustomer = await api.customers.create(customer)
      await loadCustomers()
      return newCustomer
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    setLoading(true)
    setError(null)
    try {
      const updated = await api.customers.update(id, updates)
      await loadCustomers()
      return updated
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  return {
    customers,
    loading,
    error,
    loadCustomers,
    createCustomer,
    updateCustomer,
  }
}

