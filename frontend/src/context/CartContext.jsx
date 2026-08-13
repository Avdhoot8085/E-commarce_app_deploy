import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { API_BASE } from '../api.js'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], total_cents: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const refreshCart = useCallback(async () => {
    const res = await fetch(API_BASE + '/api/cart', { credentials: 'include' })
    const data = await res.json()
    setCart(data)
  }, [])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const addToCart = useCallback(async (productId, quantity = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(API_BASE + '/api/cart/add', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Could not add to cart')
      }
      const data = await res.json()
      setCart(data)
    } catch (e) {
      setError(e.message)
      throw e
    } finally {
      setLoading(false)
    }
  }, [])

  const updateQuantity = useCallback(async (cartItemId, quantity) => {
    const res = await fetch(API_BASE + `/api/cart/${cartItemId}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    })
    const data = await res.json()
    setCart(data)
  }, [])

  const removeItem = useCallback(async (cartItemId) => {
    const res = await fetch(API_BASE + `/api/cart/${cartItemId}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    const data = await res.json()
    setCart(data)
  }, [])

  const checkout = useCallback(async () => {
    const res = await fetch(API_BASE + '/api/checkout', {
      method: 'POST',
      credentials: 'include',
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || 'Checkout failed')
    }
    const data = await res.json()
    await refreshCart()
    return data
  }, [refreshCart])

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{ cart, itemCount, loading, error, addToCart, updateQuantity, removeItem, checkout }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
