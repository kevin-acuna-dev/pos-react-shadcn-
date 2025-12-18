export interface ProductVariant {
  id: string
  productId: string
  name: string
  value: string
  priceModifier: number
  stock: number
  barcode?: string
}

export interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
  description?: string
  barcode?: string
  active: boolean
  hasVariants: boolean
  variants?: (ProductVariant | Omit<ProductVariant, "id" | "productId">)[]
}

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  productId: string
  variantId?: string
  variantInfo?: string
}

export interface Sale {
  id: string
  date: string
  customer?: string
  customerId?: string
  items: SaleItem[]
  total: number
  subtotal: number
  tax: number
  paymentMethod: string
  status: "completed" | "pending" | "cancelled"
  notes?: string
}

export interface SaleItem {
  productId: string
  productName: string
  variantId?: string
  variantInfo?: string
  quantity: number
  price: number
  subtotal: number
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  totalPurchases: number
}

