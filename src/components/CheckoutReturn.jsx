import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import './CheckoutReturn.css';

const stripePromise = loadStripe('pk_test_51SNHsZCATnHk9ZxKG6TrFgMKLPhpcplcdybIJooIfVFsEEDWklrX3CILSe9CNUQGks5WBxLlelmD7EjzY9wvVdiZ00pe2M94Vx');

function CheckoutReturn() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    const sessionIdParam = searchParams.get('session_id');
    if (sessionIdParam) {
      setSessionId(sessionIdParam);
      checkSessionStatus(sessionIdParam);
    } else {
      setStatus('error');
    }
  }, [searchParams]);

  const checkSessionStatus = async (sessionId) => {
    try {
      const response = await fetch(`/session-status?session_id=${sessionId}`);
      const data = await response.json();
      
      console.log('Session status response:', data); // Debug log
      
      if (data.status === 'complete') {
        setStatus('success');
      } else if (data.status === 'open') {
        setStatus('error');
      } else {
        console.log('Unknown status:', data.status);
        setStatus('error');
      }
    } catch (err) {
      console.error('Error checking session status:', err);
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div className="checkout-return">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Processing your payment...</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="checkout-return">
        <div className="error-container">
          <div className="error-icon">❌</div>
          <h1>Payment Failed</h1>
          <p>There was an issue processing your payment. Please try again.</p>
          {sessionId && (
            <p className="session-id">
              Session ID: {sessionId}
            </p>
          )}
          <button 
            onClick={() => navigate('/')}
            className="continue-btn"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-return">
      <div className="success-container">
        <div className="success-icon">✅</div>
        <h1>Payment Successful!</h1>
        <p>Thank you for your purchase. Your order has been confirmed.</p>
        <p>You will receive a confirmation email shortly.</p>
        {sessionId && (
          <p className="session-id">
            Session ID: {sessionId}
          </p>
        )}
        <button 
          onClick={() => navigate('/')}
          className="continue-btn"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

export default CheckoutReturn;
