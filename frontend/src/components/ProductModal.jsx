import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import './ProductModal.css'

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart()
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState(null)

  if (!product) return null

  const soldOut = product.stock === 0

  const handleAdd = async () => {
    setStatus('adding')
    setErrorMsg(null)
    try {
      await addToCart(product.id, 1)
      setStatus('added')
      setTimeout(() => setStatus('idle'), 1500)
    } catch (e) {
      setStatus('idle')
      setErrorMsg(e.message)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <div className="modal-art" style={{ '--disc-color': product.color }}>
          <span className="modal-art-groove g1" />
          <span className="modal-art-groove g2" />
          <span className="modal-art-groove g3" />
        </div>
        <div className="modal-body">
          <p className="modal-genre">
            {product.genre} &middot; {product.year}
          </p>
          <h2 className="modal-title">{product.title}</h2>
          <p className="modal-artist">{product.artist}</p>
          <p className="modal-desc">{product.description}</p>

          <div className="modal-footer">
            <span className="modal-price">{formatPrice(product.price_cents)}</span>
            <button
              className="modal-add-btn"
              onClick={handleAdd}
              disabled={soldOut || status === 'adding'}
            >
              {soldOut ? 'Sold out' : status === 'added' ? 'Added' : 'Add to crate'}
            </button>
          </div>
          {errorMsg && <p className="modal-error">{errorMsg}</p>}
          {!soldOut && <p className="modal-stock">{product.stock} in stock</p>}
        </div>
      </div>
    </div>
  )
}
