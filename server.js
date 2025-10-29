// This is your test secret API key.
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4242;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Create checkout session endpoint
app.post('/create-checkout-session', async (req, res) => {
  try {
    const { cartItems, currency = 'cad' } = req.body;

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const lineItems = cartItems.map(item => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
          description: item.brand ? `Brand: ${item.brand}` : undefined,
        },
        unit_amount: Math.round(item.price * 100), // Convert to cents
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      ui_mode: 'embedded',
      payment_method_types: ['card'], // Only allow card payments
      payment_method_options: {
        card: {
          request_three_d_secure: 'automatic'
        }
      },
      billing_address_collection: 'required',
      shipping_address_collection: {
        allowed_countries: ['CA'],
      },
      automatic_tax: {
        enabled: false,
      },
      return_url: `http://localhost:5173/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
      metadata: {
        cartItems: JSON.stringify(cartItems.map(item => ({ id: item.id, quantity: item.quantity })))
      }
    });

    res.send({ clientSecret: session.client_secret });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: error.message });
  }
});

// Session status endpoint
app.get('/session-status', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.query.session_id);
    res.send({
      status: session.status,
      customer_email: session.customer_details?.email
    });
  } catch (error) {
    console.error('Error retrieving session status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
