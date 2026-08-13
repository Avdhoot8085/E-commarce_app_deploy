import { useCart } from '../context/CartContext.jsx'
import './Header.css'

export default function Header({ onCartClick, genres, activeGenre, onGenreChange }) {
  const { itemCount } = useCart()

  return (
    <header className="header">
      <div className="header-top">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span className="groove groove-1" />
            <span className="groove groove-2" />
            <span className="groove groove-3" />
            <span className="brand-mark-label">45</span>
          </span>
          <div className="brand-text">
            <span className="brand-name">Wax &amp; Wane</span>
            <span className="brand-sub">Records, pressed small</span>
          </div>
        </div>

        <button className="cart-button" onClick={onCartClick} aria-label={`Cart, ${itemCount} items`}>
          <span className="cart-disc" aria-hidden="true" />
          <span>Crate</span>
          {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
        </button>
      </div>

      <nav className="genre-nav" aria-label="Filter by genre">
        <button
          className={activeGenre === null ? 'genre-pill active' : 'genre-pill'}
          onClick={() => onGenreChange(null)}
        >
          All
        </button>
        {genres.map((g) => (
          <button
            key={g}
            className={activeGenre === g ? 'genre-pill active' : 'genre-pill'}
            onClick={() => onGenreChange(g)}
          >
            {g}
          </button>
        ))}
      </nav>
    </header>
  )
}
