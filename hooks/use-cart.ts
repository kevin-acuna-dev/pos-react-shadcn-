import { useState } from "react"
import { Product, CartItem } from "@/types"
import { useToast } from "@/components/ui/use-toast"

export function useCart(products: Product[]) {
  const [cart, setCart] = useState<CartItem[]>([])
  const { toast } = useToast()

  const addToCart = (product: Product, variantId?: string, variantInfo?: string) => {
    const itemId = variantId ? `${product.id}_${variantId}` : product.id
    const variant = variantId ? product.variants?.find(v => v.id === variantId) : null
    const stock = variant ? variant.stock : product.stock
    const price = variant ? product.price + (variant.priceModifier || 0) : product.price
    const displayName = variantInfo ? `${product.name} (${variantInfo})` : product.name

    if (stock === 0) {
      toast({
        title: "Sin stock",
        description: `${displayName} no está disponible`,
        variant: "destructive",
      })
      return
    }

    const existingItem = cart.find(item => item.id === itemId)
    if (existingItem) {
      if (existingItem.quantity >= stock) {
        toast({
          title: "Stock insuficiente",
          description: `Solo hay ${stock} unidades disponibles`,
          variant: "destructive",
        })
        return
      }
      setCart(cart.map(item => 
        item.id === itemId 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
      toast({
        title: "Cantidad actualizada",
        description: `${displayName} cantidad: ${existingItem.quantity + 1}`,
      })
    } else {
      setCart([...cart, { 
        id: itemId, 
        name: displayName, 
        price, 
        quantity: 1, 
        productId: product.id,
        variantId,
        variantInfo
      }])
      toast({
        title: "Producto agregado",
        description: `${displayName} agregado al carrito`,
      })
    }
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQuantity = item.quantity + delta
        const product = products.find(p => p.id === item.productId)
        if (newQuantity < 1) return item
        
        const variant = item.variantId ? product?.variants?.find(v => v.id === item.variantId) : null
        const stock = variant ? variant.stock : (product?.stock || 0)
        
        if (newQuantity > stock) {
          toast({
            title: "Stock insuficiente",
            description: `Solo hay ${stock} unidades disponibles`,
            variant: "destructive",
          })
          return item
        }
        return { ...item, quantity: newQuantity }
      }
      return item
    }).filter(item => item.quantity > 0))
  }

  const removeFromCart = (id: string) => {
    const item = cart.find(i => i.id === id)
    setCart(cart.filter(item => item.id !== id))
    if (item) {
      toast({
        title: "Producto eliminado",
        description: `${item.name} removido del carrito`,
      })
    }
  }

  const clearCart = () => {
    setCart([])
    toast({ title: "Carrito limpiado" })
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartItemsCount,
  }
}

