import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from "react";
import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductPage from './components/ProductPage';
import ProductList from './components/ProductList'; 
import Archived from './components/Archived';
import Shop from './components/Shop';
import Shipping from './components/info/Shipping';
import Authenticity from './components/info/Authenticity';
import Styling from './components/Styling';
import CheckoutReturn from './components/CheckoutReturn';
import { fetchProducts } from './components/fetchProducts';
import { CartProvider } from './contexts/CartContext';

function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function loadProducts() {
      const data = await fetchProducts();
      setProducts(data);
    }
    loadProducts();
  }
  , []);
  if (!products.length) {
    return <div className="spinner center">
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
    </div>;
  }

  return (
    <CartProvider>
      <Router>
        <Header />
        <Routes>
          <Route path="/" element={<ProductList products={products} />} />
          <Route path="/product/:id" element={<ProductPage products={products} />} />
          <Route path="/archived" element={<Archived />} />
          <Route path="/shop" element={<Shop products={products} />} />
          <Route path="/info/Shipping" element={<Shipping />} />
          <Route path="/info/Authenticity" element={<Authenticity />} />
          <Route path="/styling" element={<Styling />} />
          <Route path="/checkout/return" element={<CheckoutReturn />} />
        </Routes>
        <Footer />
      </Router>
    </CartProvider>
  );
}

export default App;