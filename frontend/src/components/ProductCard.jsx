import './ProductCard.css'

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function ProductCard({ product, onOpen }) {
  const lowStock = product.stock > 0 && product.stock <= 5
  const soldOut = product.stock === 0

  return (
    <button className="product-card" onClick={() => onOpen(product)}>
      <div className="product-art" style={{ '--disc-color': product.color }}>
        <span className="product-art-groove g1" />
        <span className="product-art-groove g2" />
        <span className="product-art-groove g3" />
      </div>
      <div className="product-info">
        <p className="product-genre">{product.genre}</p>
        <h3 className="product-title">{product.title}</h3>
        <p className="product-artist">{product.artist}</p>
        <div className="product-meta">
          <span className="product-price">{formatPrice(product.price_cents)}</span>
          {soldOut && <span className="stock-tag sold-out">Sold out</span>}
          {!soldOut && lowStock && <span className="stock-tag low">Only {product.stock} left</span>}
        </div>
      </div>
    </button>
  )
}
