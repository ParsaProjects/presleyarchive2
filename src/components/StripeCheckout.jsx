import React, { useCallback, useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout
} from '@stripe/react-stripe-js';
import { useCart } from '../contexts/CartContext';
import './StripeCheckout.css';
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function StripeCheckout({ cartItems, onClose }) {
  const [error, setError] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { clearCart, removeFromCart } = useCart();

  const handleRemoveItem = async (itemId) => {
    // Remove item from cart first
    removeFromCart(itemId);
    
    // Get updated cart items (after removal)
    const updatedCartItems = cartItems.filter(item => item.id !== itemId);
    
    // If cart is empty, close checkout
    if (updatedCartItems.length === 0) {
      onClose();
      return;
    }
    
    // Update Stripe session with new cart items
    setIsLoading(true);
    try {
      const response = await fetch("/create-checkout-session", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cartItems: updatedCartItems,
          currency: 'cad',
        }),
      });
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setClientSecret(data.clientSecret);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClientSecret = useCallback(() => {
    // Create a Checkout Session
    return fetch("/create-checkout-session", {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cartItems: cartItems,
        currency: 'cad',
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          throw new Error(data.error);
        }
        return data.clientSecret;
      })
      .catch((err) => {
        setError(err.message);
        throw err;
      });
  }, [cartItems]);

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchClientSecret().then(secret => {
        setClientSecret(secret);
      }).catch(err => {
        setError(err.message);
      });
    } else {
      setClientSecret(null);
    }
  }, [cartItems, fetchClientSecret]);

  const options = clientSecret ? { clientSecret } : { fetchClientSecret };

  return (
    <div className="stripe-checkout-overlay">
      <div className="stripe-checkout-modal">
            <div className="checkout-header">
              <h3>Complete Your Purchase</h3>
              <div className="header-buttons">
                <button className="clear-cart-btn" onClick={clearCart} title="Clear Cart">
                  clear
                </button>
                <button className="close-btn" onClick={onClose}>×</button>
              </div>
            </div>
        
        <div className="product-summary">
          <h4>Shopping Cart ({cartItems.length} items)</h4>
          {cartItems.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
                <div className="cart-items">
                  {cartItems.map((item, index) => (
                    <div key={index} className="cart-item">
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-quantity">x{item.quantity}</span>
                      </div>
                      <div className="item-actions">
                        <span className="item-price">${(item.price * item.quantity).toFixed(2)} CAD</span>
                        <button 
                          className="remove-item-btn" 
                          onClick={() => handleRemoveItem(item.id)}
                          title="Remove item"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="cart-total">
                    <strong>Total: ${cartItems.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)} CAD</strong>
                  </div>
                </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

            <div className="checkout-container">
              {isLoading ? (
                <div className="loading-message">Updating checkout...</div>
              ) : (
                <EmbeddedCheckoutProvider
                  stripe={stripePromise}
                  options={options}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              )}
            </div>

        <div className="stripe-info">
          <p>Secure payment powered by Stripe</p>
          <div className="payment-methods">
            <span>💳</span>
            <span>🔒</span>
            <span>📱</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StripeCheckout;
