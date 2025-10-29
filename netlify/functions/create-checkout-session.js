const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { cartItems, currency = 'cad' } = JSON.parse(event.body);

    if (!cartItems || cartItems.length === 0) {
      return {
        statusCode: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Cart is empty' })
      };
    }

    const lineItems = cartItems.map(item => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
          description: item.brand ? `Brand: ${item.brand}` : undefined,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      ui_mode: 'embedded',
      payment_method_types: ['card'],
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
      return_url: `https://presleyarchive.com/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
      metadata: {
        cartItems: JSON.stringify(cartItems.map(item => ({ id: item.id, quantity: item.quantity })))
      }
    });

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ clientSecret: session.client_secret })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: error.message })
    };
  }
};
