export const api = {
  products: {
    getAll: async () => {
      const res = await fetch("/api/products")
      if (!res.ok) throw new Error("Error al cargar productos")
      return res.json()
    },
    getById: async (id: string) => {
      const res = await fetch(`/api/products?id=${id}`)
      if (!res.ok) throw new Error("Error al cargar producto")
      return res.json()
    },
    getByBarcode: async (barcode: string) => {
      const res = await fetch(`/api/products?barcode=${barcode}`)
      if (!res.ok) return null
      return res.json()
    },
    create: async (product: any) => {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      })
      if (!res.ok) throw new Error("Error al crear producto")
      return res.json()
    },
    update: async (id: string, updates: any) => {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      })
      if (!res.ok) throw new Error("Error al actualizar producto")
      return res.json()
    },
    delete: async (id: string) => {
      const res = await fetch(`/api/products?id=${id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Error al eliminar producto")
      return res.json()
    },
  },
  sales: {
    getAll: async () => {
      const res = await fetch("/api/sales")
      if (!res.ok) throw new Error("Error al cargar ventas")
      return res.json()
    },
    getById: async (id: string) => {
      const res = await fetch(`/api/sales?id=${id}`)
      if (!res.ok) throw new Error("Error al cargar venta")
      return res.json()
    },
    getByCustomerId: async (customerId: string) => {
      const res = await fetch(`/api/sales?customerId=${customerId}`)
      if (!res.ok) throw new Error("Error al cargar ventas del cliente")
      return res.json()
    },
    create: async (sale: any) => {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sale),
      })
      if (!res.ok) throw new Error("Error al crear venta")
      return res.json()
    },
  },
  customers: {
    getAll: async () => {
      const res = await fetch("/api/customers")
      if (!res.ok) throw new Error("Error al cargar clientes")
      return res.json()
    },
    create: async (customer: any) => {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer),
      })
      if (!res.ok) throw new Error("Error al crear cliente")
      return res.json()
    },
    update: async (id: string, updates: any) => {
      const res = await fetch("/api/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      })
      if (!res.ok) throw new Error("Error al actualizar cliente")
      return res.json()
    },
  },
  inventory: {
    getAll: async () => {
      const res = await fetch("/api/inventory")
      if (!res.ok) throw new Error("Error al cargar inventario")
      return res.json()
    },
    getLowStock: async () => {
      const res = await fetch("/api/inventory?lowStock=true")
      if (!res.ok) throw new Error("Error al cargar productos con stock bajo")
      return res.json()
    },
    update: async (productId: string, quantity: number, operation: string) => {
      const res = await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, operation }),
      })
      if (!res.ok) throw new Error("Error al actualizar inventario")
      return res.json()
    },
  },
  invoices: {
    getById: async (id: string) => {
      const res = await fetch(`/api/invoices?id=${id}`)
      if (!res.ok) throw new Error("Error al cargar factura")
      return res.json()
    },
  },
}

