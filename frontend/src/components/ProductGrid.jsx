import ProductCard from './ProductCard.jsx'
import './ProductGrid.css'

export default function ProductGrid({ products, onOpen, loading }) {
  if (loading) {
    return <p className="grid-status">Loading the crate&hellip;</p>
  }

  if (products.length === 0) {
    return <p className="grid-status">Nothing in this genre right now.</p>
  }

  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onOpen={onOpen} />
      ))}
    </div>
  )
}
