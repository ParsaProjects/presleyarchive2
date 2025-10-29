import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSwipeable } from 'react-swipeable';
import { Helmet } from 'react-helmet-async';
import StripeCheckout from './StripeCheckout';
import { useCart } from '../contexts/CartContext';
import './ProductPage.css';

function shuffleArray(array) {
  const shuffled = array.slice(); // copy the array
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function ProductPage({ products }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find(p => String(p.id) === id);
  if (!product) {
    return <div>Product not found</div>;
  }

  const images = product.images || [product.image];
  const [current, setCurrent] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const { addToCart, cartItems } = useCart();

  const handleAddToCart = () => {
    const isAlreadyInCart = cartItems.some(item => item.id === product.id);
    if (isAlreadyInCart) {
      setShowAddedMessage(true);
      setTimeout(() => setShowAddedMessage(false), 2000);
      return;
    }
    addToCart(product);
    setShowAddedMessage(true);
    setTimeout(() => setShowAddedMessage(false), 2000);
  };

  const previmage = () => {
    setCurrent(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextimage = () => {
    setCurrent(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlers = useSwipeable({
    onSwipeStart: () => setIsSwiping(true),
    onSwipeEnd: () => setIsSwiping(false),
    onSwipedLeft: nextimage,
    onSwipedRight: previmage,
    preventDefaultTouchmoveEvent: true,
    trackMouse: true,
    delta: 10, // Minimum swipe distance
    swipeDuration: 500, // Maximum time for swipe motion
  });

  // Instead of recalculating suggestions on every render, use useMemo.
  const suggestions = useMemo(() => {
    const suggestionCandidates = products.filter(
      p => p.collection === product.collection && p.id !== product.id && p.sold !== "yes"
    );
    return shuffleArray(suggestionCandidates).slice(0, 4);
  }, [products, product.collection, product.id]);

  const imageContainerRef = useRef(null);

  useEffect(() => {
    if (imageContainerRef.current) {
      imageContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [product.id]);

  // Clean up depop URL if needed
  const depopSlug = product.depop || '';
  const cleanDepopUrl = `https://www.depop.com/products/presley_archive${depopSlug}`;

  const metaTitle = `${product.name} — Presley Archive`;
  const metaDescription = product.description1 || product.description2 || `Shop ${product.name} at Presley Archive.`;

  const structuredData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    image: images.map(src => (new URL(src, window.location.origin)).href),
    description: metaDescription,
    brand: {
      "@type": "Brand",
      name: product.brand || 'Presley Archive'
    },
    offers: {
      "@type": "Offer",
      url: window.location.href,
      priceCurrency: "CAD",
      price: typeof product.price === 'number' ? product.price : String(product.price || ''),
      availability: product.sold === 'yes' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock'
    }
  };

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={window.location.href} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={images[0]} />
      </Helmet>
      
      {showCheckout && (
        <StripeCheckout 
          product={product} 
          onClose={() => setShowCheckout(false)} 
        />
      )}

      <div className="product-page">
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="carousel" {...handlers}>
            {images.length > 1 && (
              <div 
                className="arrow" 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (typeof nextimage === 'function') {
                    nextimage();
                  }
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (typeof nextimage === 'function') {
                    nextimage();
                  }
                }}
              >
                <div className="arrow-top"></div>
                <div className="arrow-bottom"></div>
              </div>
            )}
            <div className="carousel-center" ref={imageContainerRef}>
              <div className="product-image-container">
                <img 
                  src={images[current]} 
                  alt={product.name} 
                  className={`modal-image ${isSwiping ? 'swiping' : ''}`}
                />
              </div>
              <div className="carousel-counter">
                {images.length > 1 ? `${current + 1} / ${images.length}` : null}
              </div>
            </div>
            {images.length > 1 && (
              <div 
                className="arrow-right" 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (typeof previmage === 'function') {
                    previmage();
                  }
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (typeof previmage === 'function') {
                    previmage();
                  }
                }}
              >
                <div className="arrow-right-top"></div>
                <div className="arrow-right-bottom"></div>
              </div>
            )}
          </div>
        </div>
        <div className="prod-details">
          <h2 className="prod-name">{product.name}</h2>
          <div className="prod-place">
            <p className="prod-price">
              {typeof product.price === 'number' ? (Number.isInteger(product.price) ? `$${product.price} CAD` : `$${product.price.toFixed(2)} CAD`) : product.price}
            </p>
            <p className="prod-sold">{product.sold === "yes" ? "sold out" : " "}</p>
          </div> 
          <p className="prod-brand">{product.brand}</p>
          <p className="prod-description1">{product.description1}</p>
          <p className="prod-description2">{product.description2}</p>
          <p className="prod-description3">{product.description3}</p>
          <p className="prod-description4">{product.description4}</p>
          
          <div className="buy-links">
            {product.sold !== "yes" && (
              <button 
                className="add-to-cart-btn"
                onClick={handleAddToCart}
              >
                {cartItems.some(item => item.id === product.id) ? 'in cart' : 'add to cart'}
              </button>
            )}
            {showAddedMessage && (
              <div className="added-message">
                {cartItems.some(item => item.id === product.id) 
                  ? 'Item already in cart!' 
                  : 'Added to cart!'
                }
              </div>
            )}
          
          </div>
        </div>
      </div>
      <div className="suggestion">
        <h3 className="suggestion-title">you may also like</h3>
        <div className="suggestion-grid">
          {suggestions.filter(p => p.sold !== "yes").length === 0 ? (
            <div className="no-suggestions">no suggestions available.</div>
          ) : (
            suggestions
              .filter(p => p.sold !== "yes")
              .map(p => (
                <div
                  key={p.id}
                  className="suggestion-item"
                  onClick={() => navigate(`/product/${p.id}`)}
                >
                  <img
                    src={p.image || "/placeholder.jpg"}
                    alt={p.name}
                    className="suggestion-image"
                  />
                  <div className="suggestion-info">
                    <h4 className="p-name">{p.name}</h4>
                    <p className="p-brand">{p.brand}</p>
                    <p className="p-price">
                      {typeof p.price === 'number' ? (Number.isInteger(p.price) ? `$${p.price} CAD` : `$${p.price.toFixed(2)} CAD`) : p.price}
                    </p>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>
    </>
  );
}

export default ProductPage;