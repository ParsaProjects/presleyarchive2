import { useState } from 'react';
import { Link, useLocation, NavLink } from 'react-router-dom';
import StripeCheckout from './StripeCheckout';
import { useCart } from '../contexts/CartContext';
import shoppingBagIcon from './icon/shopping-bag.png';
import './Header.css';

function Header () {
  const location = useLocation();
  
  // Hide banner on /shop and /archived (with or without trailing slash)
  const hideBanner =
    location.pathname === "/shop" ||
    location.pathname === "/archived" ||
    location.pathname === "/archived/" ||
    location.pathname.startsWith("/info/") ||
    location.pathname.startsWith("/styling") ||
    location.pathname.startsWith("/product");

  const [open, setOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const { cartItems, getTotalItems } = useCart();

  return (
    <>
      <header>
        
          <Link to="/" className="logo-link">
            <img
              src="https://i.postimg.cc/7YC1HvYT/Untitled-design.png"
              alt="logo"
              className="logo"
            />
          </Link>
        
        {/* Shopping cart icon */}
        <button 
          className="checkout-icon" 
          onClick={() => setShowCheckout(true)}
          title="Shopping Cart"
        >
          <img 
            src={shoppingBagIcon} 
            alt="Shopping Cart" 
            className="cart-icon"
          />
          {getTotalItems() > 0 && (
            <span className="cart-count">{getTotalItems()}</span>
          )}
        </button>

        {/* Hamburger button for mobile nav */}
        <button className={`nav-toggle${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
        {/* Desktop navigation */}
        <nav className="navbar desktop-nav">
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => isActive ? "active-nav-link" : undefined}>
                home
              </NavLink>
            </li>
            <li>
              <NavLink to="/shop" className={({ isActive }) => isActive ? "active-nav-link" : undefined}>
                shop
              </NavLink>
            </li>
            <li>
              <NavLink to="/archived" className={({ isActive }) => isActive ? "active-nav-link" : undefined}>
                archive
              </NavLink>
            </li>
            <li>
              <NavLink to="/styling" className={({ isActive }) => isActive ? "active-nav-link" : undefined}>
                style bundles
              </NavLink>
            </li>
          </ul>
        </nav>
        {/* Mobile side-navbar */}
        <nav className={`side-navbar${open ? ' open' : ''}`}>
          <ul>
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => isActive ? "active-side-link" : undefined}
                onClick={() => setOpen(false)}
              >
                home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/shop"
                className={({ isActive }) => isActive ? "active-side-link" : undefined}
                onClick={() => setOpen(false)}
              >
                shop
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/archived/"
                className={({ isActive }) => isActive ? "active-side-link" : undefined}
                onClick={() => setOpen(false)}
              >
                archive
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/styling"
                className={({ isActive }) => isActive ? "active-side-link" : undefined}
                onClick={() => setOpen(false)}
              >
                style bundles
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>
      {/* Backdrop for mobile nav */}
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)}></div>}
      {!hideBanner && (
        <div className="banner-container">
          <img
            src="https://i.pinimg.com/originals/bc/2e/f6/bc2ef6bef23bebd1c94c0709fe832077.gif"
            alt="banner"
            className="banner"
          />
        </div>
      )}
      
      {showCheckout && (
        <StripeCheckout 
          cartItems={cartItems}
          onClose={() => setShowCheckout(false)} 
        />
      )}
    </>
  );
}
//src="https://i.imgur.com/f9gL5bi.jpg"
export default Header;