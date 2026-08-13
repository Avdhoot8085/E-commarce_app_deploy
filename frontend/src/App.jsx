import { useEffect, useMemo, useState } from 'react'
import { CartProvider } from './context/CartContext.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import ProductModal from './components/ProductModal.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { API_BASE } from './api.js'

export default function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeGenre, setActiveGenre] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    const url = activeGenre
      ? `${API_BASE}/api/products?genre=${encodeURIComponent(activeGenre)}`
      : `${API_BASE}/api/products`
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products)
        setLoading(false)
      })
  }, [activeGenre])

  const [allProducts, setAllProducts] = useState([])
  useEffect(() => {
    fetch(API_BASE + '/api/products')
      .then((r) => r.json())
      .then((d) => setAllProducts(d.products))
  }, [])

  const genres = useMemo(
    () => [...new Set(allProducts.map((p) => p.genre))].sort(),
    [allProducts]
  )

  return (
    <CartProvider>
      <Header
        onCartClick={() => setCartOpen(true)}
        genres={genres}
        activeGenre={activeGenre}
        onGenreChange={setActiveGenre}
      />
      <Hero />
      <ProductGrid products={products} onOpen={setSelectedProduct} loading={loading} />
      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </CartProvider>
  )
}
