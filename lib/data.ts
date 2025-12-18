import db from "./db"
import { Product, Sale, SaleItem, Customer, ProductVariant } from "@/types"

export const getProducts = () => {
  const stmt = db.prepare("SELECT * FROM products WHERE active = 1")
  const products = stmt.all() as any[]
  const variantsStmt = db.prepare("SELECT * FROM product_variants WHERE product_id = ?")
  
  return products.map(p => {
    const variants = p.has_variants === 1 ? variantsStmt.all(p.id) as any[] : []
    return {
      id: p.id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      category: p.category,
      description: p.description,
      barcode: p.barcode,
      active: p.active === 1,
      hasVariants: p.has_variants === 1,
      variants: variants.map(v => ({
        id: v.id,
        productId: v.product_id,
        name: v.name,
        value: v.value,
        priceModifier: v.price_modifier,
        stock: v.stock,
        barcode: v.barcode,
      })),
    }
  }) as Product[]
}

export const getProduct = (id: string) => {
  const stmt = db.prepare("SELECT * FROM products WHERE id = ?")
  const product = stmt.get(id) as any
  if (!product) return undefined
  
  const variants = product.has_variants === 1 
    ? (db.prepare("SELECT * FROM product_variants WHERE product_id = ?").all(id) as any[]).map(v => ({
        id: v.id,
        productId: v.product_id,
        name: v.name,
        value: v.value,
        priceModifier: v.price_modifier,
        stock: v.stock,
        barcode: v.barcode,
      }))
    : []
  
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    category: product.category,
    description: product.description,
    barcode: product.barcode,
    active: product.active === 1,
    hasVariants: product.has_variants === 1,
    variants,
  } as Product
}

export const generateBarcode = (): string => {
  const prefix = "770"
  const random = Math.floor(Math.random() * 10000000000).toString().padStart(10, "0")
  const barcode = prefix + random
  
  const checkDigit = (code: string): number => {
    let sum = 0
    for (let i = 0; i < code.length; i++) {
      const digit = parseInt(code[i])
      sum += i % 2 === 0 ? digit : digit * 3
    }
    return (10 - (sum % 10)) % 10
  }
  
  return barcode + checkDigit(barcode).toString()
}

export const getProductByBarcode = (barcode: string) => {
  let product = db.prepare("SELECT * FROM products WHERE barcode = ? AND active = 1").get(barcode) as any
  if (!product) {
    const variant = db.prepare("SELECT * FROM product_variants WHERE barcode = ?").get(barcode) as any
    if (variant) {
      product = db.prepare("SELECT * FROM products WHERE id = ? AND active = 1").get(variant.product_id) as any
    }
  }
  if (!product) return undefined
  
  const variants = product.has_variants === 1 
    ? (db.prepare("SELECT * FROM product_variants WHERE product_id = ?").all(product.id) as any[]).map(v => ({
        id: v.id,
        productId: v.product_id,
        name: v.name,
        value: v.value,
        priceModifier: v.price_modifier,
        stock: v.stock,
        barcode: v.barcode,
      }))
    : []
  
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    category: product.category,
    description: product.description,
    barcode: product.barcode,
    active: product.active === 1,
    hasVariants: product.has_variants === 1,
    variants,
  } as Product
}

export const addProduct = (product: Omit<Product, "id">) => {
  const id = Date.now().toString()
  const barcode = product.barcode || generateBarcode()
  
  const stmt = db.prepare(`
    INSERT INTO products (id, name, price, stock, category, description, barcode, active, has_variants)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  try {
    stmt.run(
      id,
      product.name,
      product.price,
      typeof product.stock === "number" ? product.stock : (product.stock ? parseInt(String(product.stock)) || 0 : 0),
      product.category,
      product.description || null,
      barcode,
      product.active !== undefined ? (product.active ? 1 : 0) : 1,
      product.hasVariants !== undefined ? (product.hasVariants ? 1 : 0) : 0
    )
  } catch (dbError) {
    console.error("Database error in addProduct:", dbError)
    throw dbError
  }
  
  if (product.hasVariants && product.variants && product.variants.length > 0) {
    const variantStmt = db.prepare(`
      INSERT INTO product_variants (id, product_id, name, value, price_modifier, stock, barcode)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    for (const variant of product.variants) {
      const variantId = `${id}_${Date.now()}_${Math.random()}`
      variantStmt.run(
        variantId,
        id,
        variant.name,
        variant.value,
        variant.priceModifier || 0,
        variant.stock || 0,
        variant.barcode || null
      )
    }
  }
  
  return getProduct(id)!
}

export const updateProduct = (id: string, updates: Partial<Product>) => {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.name !== undefined) {
    fields.push("name = ?")
    values.push(updates.name)
  }
  if (updates.price !== undefined) {
    fields.push("price = ?")
    values.push(updates.price)
  }
  if (updates.stock !== undefined) {
    fields.push("stock = ?")
    values.push(updates.stock)
  }
  if (updates.category !== undefined) {
    fields.push("category = ?")
    values.push(updates.category)
  }
  if (updates.description !== undefined) {
    fields.push("description = ?")
    values.push(updates.description || null)
  }
  if (updates.barcode !== undefined) {
    fields.push("barcode = ?")
    values.push(updates.barcode || null)
  }
  if (updates.active !== undefined) {
    fields.push("active = ?")
    values.push(updates.active ? 1 : 0)
  }
  if (updates.hasVariants !== undefined) {
    fields.push("has_variants = ?")
    values.push(updates.hasVariants ? 1 : 0)
  }
  
  if (fields.length > 0) {
    values.push(id)
    const stmt = db.prepare(`UPDATE products SET ${fields.join(", ")} WHERE id = ?`)
    stmt.run(...values)
  }
  
  if (updates.variants !== undefined) {
    const deleteStmt = db.prepare("DELETE FROM product_variants WHERE product_id = ?")
    deleteStmt.run(id)
    
    if (updates.variants.length > 0) {
      const variantStmt = db.prepare(`
        INSERT INTO product_variants (id, product_id, name, value, price_modifier, stock, barcode)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      for (const variant of updates.variants) {
        const variantId = variant.id || `${id}_${Date.now()}_${Math.random()}`
        variantStmt.run(
          variantId,
          id,
          variant.name,
          variant.value,
          variant.priceModifier || 0,
          variant.stock || 0,
          variant.barcode || null
        )
      }
    }
  }
  
  return getProduct(id) || null
}

export const addVariant = (productId: string, variant: Omit<ProductVariant, "id" | "productId">) => {
  const id = `${productId}_${Date.now()}_${Math.random()}`
  const stmt = db.prepare(`
    INSERT INTO product_variants (id, product_id, name, value, price_modifier, stock, barcode)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  stmt.run(
    id,
    productId,
    variant.name,
    variant.value,
    variant.priceModifier || 0,
    variant.stock || 0,
    variant.barcode || null
  )
  return getProduct(productId)!
}

export const updateVariant = (variantId: string, updates: Partial<ProductVariant>) => {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.name !== undefined) {
    fields.push("name = ?")
    values.push(updates.name)
  }
  if (updates.value !== undefined) {
    fields.push("value = ?")
    values.push(updates.value)
  }
  if (updates.priceModifier !== undefined) {
    fields.push("price_modifier = ?")
    values.push(updates.priceModifier)
  }
  if (updates.stock !== undefined) {
    fields.push("stock = ?")
    values.push(updates.stock)
  }
  if (updates.barcode !== undefined) {
    fields.push("barcode = ?")
    values.push(updates.barcode || null)
  }
  
  if (fields.length === 0) return null
  
  values.push(variantId)
  const stmt = db.prepare(`UPDATE product_variants SET ${fields.join(", ")} WHERE id = ?`)
  stmt.run(...values)
  
  const variant = db.prepare("SELECT product_id FROM product_variants WHERE id = ?").get(variantId) as any
  return variant ? getProduct(variant.product_id) : null
}

export const deleteVariant = (variantId: string) => {
  const variant = db.prepare("SELECT product_id FROM product_variants WHERE id = ?").get(variantId) as any
  const stmt = db.prepare("DELETE FROM product_variants WHERE id = ?")
  stmt.run(variantId)
  return variant ? getProduct(variant.product_id) : null
}

export const deleteProduct = (id: string) => {
  const stmt = db.prepare("DELETE FROM products WHERE id = ?")
  stmt.run(id)
  return true
}

export const updateProductStock = (id: string, quantity: number) => {
  const stmt = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?")
  stmt.run(quantity, id)
  return getProduct(id) || null
}

export const getSales = () => {
  const salesStmt = db.prepare("SELECT * FROM sales ORDER BY date DESC")
  const sales = salesStmt.all() as any[]
  
  const itemsStmt = db.prepare("SELECT * FROM sale_items WHERE sale_id = ?")
  
  return sales.map(sale => {
    const items = itemsStmt.all(sale.id) as any[]
    return {
      id: sale.id,
      date: sale.date,
      customer: sale.customer_name,
      customerId: sale.customer_id,
      items: items.map(item => ({
        productId: item.product_id,
        productName: item.product_name,
        variantId: item.variant_id || undefined,
        variantInfo: item.variant_info || undefined,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),
      total: sale.total,
      subtotal: sale.subtotal,
      tax: sale.tax,
      paymentMethod: sale.payment_method,
      status: sale.status,
      notes: sale.notes,
    }
  }) as Sale[]
}

export const getSalesByCustomer = (customerId: string) => {
  const salesStmt = db.prepare("SELECT * FROM sales WHERE customer_id = ? ORDER BY date DESC")
  const sales = salesStmt.all(customerId) as any[]
  
  const itemsStmt = db.prepare("SELECT * FROM sale_items WHERE sale_id = ?")
  
  return sales.map(sale => {
    const items = itemsStmt.all(sale.id) as any[]
    return {
      id: sale.id,
      date: sale.date,
      customer: sale.customer_name,
      customerId: sale.customer_id,
      items: items.map(item => ({
        productId: item.product_id,
        productName: item.product_name,
        variantId: item.variant_id || undefined,
        variantInfo: item.variant_info || undefined,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),
      total: sale.total,
      subtotal: sale.subtotal,
      tax: sale.tax,
      paymentMethod: sale.payment_method,
      status: sale.status,
      notes: sale.notes,
    }
  }) as Sale[]
}

export const getSale = (id: string) => {
  const saleStmt = db.prepare("SELECT * FROM sales WHERE id = ?")
  const sale = saleStmt.get(id) as any
  
  if (!sale) return undefined
  
  const itemsStmt = db.prepare("SELECT * FROM sale_items WHERE sale_id = ?")
  const items = itemsStmt.all(id) as any[]
  
  return {
    id: sale.id,
    date: sale.date,
    customer: sale.customer_name,
    customerId: sale.customer_id,
    items: items.map(item => ({
      productId: item.product_id,
      productName: item.product_name,
      variantId: item.variant_id || undefined,
      variantInfo: item.variant_info || undefined,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    })),
    total: sale.total,
    subtotal: sale.subtotal,
    tax: sale.tax,
    paymentMethod: sale.payment_method,
    status: sale.status,
    notes: sale.notes,
  } as Sale
}

export const addSale = (sale: Omit<Sale, "id" | "date" | "subtotal" | "tax">) => {
  const id = `V${Date.now()}`
  const date = new Date().toISOString()
  const subtotal = sale.items.reduce((sum, item) => sum + item.subtotal, 0)
  const tax = subtotal * 0.19
  const total = subtotal + tax
  
  const insertSale = db.prepare(`
    INSERT INTO sales (id, date, customer_id, customer_name, subtotal, tax, total, payment_method, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  
  const insertItem = db.prepare(`
    INSERT INTO sale_items (sale_id, product_id, product_name, variant_id, variant_info, quantity, price, subtotal)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  
  const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?")
  const updateVariantStock = db.prepare("UPDATE product_variants SET stock = stock - ? WHERE id = ?")
  
  const updateCustomer = db.prepare("UPDATE customers SET total_purchases = total_purchases + ? WHERE id = ?")
  
  const transaction = db.transaction(() => {
    insertSale.run(
      id,
      date,
      sale.customerId || null,
      sale.customer || null,
      subtotal,
      tax,
      total,
      sale.paymentMethod,
      sale.status,
      sale.notes || null
    )
    
    for (const item of sale.items) {
      const variantInfo = item.variantInfo || (item.variantId ? null : null)
      insertItem.run(
        id,
        item.productId,
        item.productName,
        item.variantId || null,
        variantInfo || null,
        item.quantity,
        item.price,
        item.subtotal
      )
      
      if (item.variantId) {
        updateVariantStock.run(item.quantity, item.variantId)
      } else {
        updateStock.run(item.quantity, item.productId)
      }
    }
    
    if (sale.customerId) {
      updateCustomer.run(total, sale.customerId)
    }
  })
  
  transaction()
  
  return getSale(id)!
}

export const getCustomers = () => {
  const stmt = db.prepare("SELECT * FROM customers ORDER BY name")
  const customers = stmt.all() as any[]
  return customers.map(c => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    totalPurchases: c.total_purchases,
  })) as Customer[]
}

export const getCustomer = (id: string) => {
  const stmt = db.prepare("SELECT * FROM customers WHERE id = ?")
  const customer = stmt.get(id) as any
  if (!customer) return undefined
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    totalPurchases: customer.total_purchases,
  } as Customer
}

export const addCustomer = (customer: Omit<Customer, "id" | "totalPurchases">) => {
  const id = Date.now().toString()
  const stmt = db.prepare(`
    INSERT INTO customers (id, name, email, phone, total_purchases)
    VALUES (?, ?, ?, ?, 0)
  `)
  stmt.run(id, customer.name, customer.email, customer.phone)
  return getCustomer(id)!
}

export const updateCustomer = (id: string, updates: Partial<Customer>) => {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.name !== undefined) {
    fields.push("name = ?")
    values.push(updates.name)
  }
  if (updates.email !== undefined) {
    fields.push("email = ?")
    values.push(updates.email)
  }
  if (updates.phone !== undefined) {
    fields.push("phone = ?")
    values.push(updates.phone)
  }
  if (updates.totalPurchases !== undefined) {
    fields.push("total_purchases = ?")
    values.push(updates.totalPurchases)
  }
  
  if (fields.length === 0) return getCustomer(id) || null
  
  values.push(id)
  const stmt = db.prepare(`UPDATE customers SET ${fields.join(", ")} WHERE id = ?`)
  stmt.run(...values)
  return getCustomer(id) || null
}
