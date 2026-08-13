import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import './CartDrawer.css'

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function CartDrawer({ open, onClose }) {
  const { cart, updateQuantity, removeItem, checkout } = useCart()
  const [checkingOut, setCheckingOut] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [error, setError] = useState(null)

  if (!open) return null

  const handleCheckout = async () => {
    setCheckingOut(true)
    setError(null)
    try {
      const order = await checkout()
      setConfirmedOrder(order)
    } catch (e) {
      setError(e.message)
    } finally {
      setCheckingOut(false)
    }
  }

  const handleClose = () => {
    setConfirmedOrder(null)
    setError(null)
    onClose()
  }

  return (
    <div className="drawer-overlay" onClick={handleClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Your crate</h2>
          <button className="drawer-close" onClick={handleClose} aria-label="Close cart">
            &times;
          </button>
        </div>

        {confirmedOrder ? (
          <div className="drawer-confirm">
            <span className="confirm-disc" aria-hidden="true" />
            <h3>Order #{confirmedOrder.order_id} placed</h3>
            <p>
              {formatPrice(confirmedOrder.total_cents)} total. We&rsquo;ll get it wrapped and
              on its way.
            </p>
            <button className="drawer-checkout-btn" onClick={handleClose}>
              Keep browsing
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {cart.items.length === 0 && <p className="drawer-empty">Crate&rsquo;s empty. Go dig.</p>}
              {cart.items.map((item) => (
                <div className="drawer-item" key={item.cart_item_id}>
                  <span className="drawer-item-disc" style={{ '--disc-color': item.color }} />
                  <div className="drawer-item-info">
                    <p className="drawer-item-title">{item.title}</p>
                    <p className="drawer-item-artist">{item.artist}</p>
                    <div className="drawer-item-controls">
                      <button
                        onClick={() => updateQuantity(item.cart_item_id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        &minus;
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                      <button
                        className="drawer-item-remove"
                        onClick={() => removeItem(item.cart_item_id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="drawer-item-subtotal">{formatPrice(item.subtotal_cents)}</span>
                </div>
              ))}
            </div>

            {cart.items.length > 0 && (
              <div className="drawer-footer">
                <div className="drawer-total">
                  <span>Total</span>
                  <span>{formatPrice(cart.total_cents)}</span>
                </div>
                {error && <p className="drawer-error">{error}</p>}
                <button
                  className="drawer-checkout-btn"
                  onClick={handleCheckout}
                  disabled={checkingOut}
                >
                  {checkingOut ? 'Placing order…' : 'Check out'}
                </button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
