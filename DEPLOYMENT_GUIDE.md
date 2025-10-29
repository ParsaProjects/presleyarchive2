# 🚀 Live Deployment Guide for Stripe + Netlify

## 📋 **Step 1: Get Live Stripe Keys**

### **1.1 Activate Your Stripe Account**
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Complete account verification (business details, bank account, etc.)
3. Switch from "Test mode" to "Live mode" (toggle in top-left)

### **1.2 Get Live API Keys**
1. In **Live mode**, go to **Developers > API keys**
2. Copy your **Live Publishable Key** (starts with `pk_live_...`)
3. Copy your **Live Secret Key** (starts with `sk_live_...`)

## 🔧 **Step 2: Update Code for Production**

### **2.1 Update Server.js**
Replace the test keys with live keys:

```javascript
// Replace this line in server.js:
const stripe = require('stripe')('YOUR_SECRET_KEY_HERE');

// With your live secret key:
const stripe = require('stripe')('sk_live_YOUR_LIVE_SECRET_KEY_HERE');
```

### **2.2 Update StripeCheckout.jsx**
Replace the test publishable key:

```javascript
// Replace this line in StripeCheckout.jsx:
const stripePromise = loadStripe('pk_test_51SNHsZCATnHk9ZxKG6TrFgMKLPhpcplcdybIJooIfVFsEEDWklrX3CILSe9CNUQGks5WBxLlelmD7EjzY9wvVdiZ00pe2M94Vx');

// With your live publishable key:
const stripePromise = loadStripe('pk_live_YOUR_LIVE_PUBLISHABLE_KEY_HERE');
```

### **2.3 Update Return URL**
In `server.js`, update the return URL to your production domain:

```javascript
// Replace:
return_url: `http://localhost:5173/checkout/return?session_id={CHECKOUT_SESSION_ID}`,

// With your Netlify domain:
return_url: `https://your-site-name.netlify.app/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
```

## 🌐 **Step 3: Deploy to Netlify**

### **3.1 Prepare for Deployment**
1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Create netlify.toml** (for serverless functions):
   ```toml
   [build]
     publish = "dist"
     command = "npm run build"

   [functions]
     directory = "netlify/functions"

   [[redirects]]
     from = "/create-checkout-session"
     to = "/.netlify/functions/create-checkout-session"
     status = 200

   [[redirects]]
     from = "/session-status"
     to = "/.netlify/functions/session-status"
     status = 200
   ```

### **3.2 Create Netlify Functions**
Create `netlify/functions/create-checkout-session.js`:

```javascript
const stripe = require('stripe')('sk_live_YOUR_LIVE_SECRET_KEY_HERE');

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
      return_url: `https://your-site-name.netlify.app/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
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
```

Create `netlify/functions/session-status.js`:

```javascript
const stripe = require('stripe')('sk_live_YOUR_LIVE_SECRET_KEY_HERE');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const sessionId = event.queryStringParameters.session_id;
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        status: session.status,
        customer_email: session.customer_details?.email
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

### **3.3 Deploy to Netlify**

**Option A: Drag & Drop**
1. Run `npm run build`
2. Go to [Netlify](https://netlify.com)
3. Drag the `dist` folder to the deploy area

**Option B: Git Integration**
1. Push your code to GitHub
2. Connect Netlify to your GitHub repo
3. Set build command: `npm run build`
4. Set publish directory: `dist`

## 🔒 **Step 4: Security Considerations**

### **4.1 Environment Variables**
- **Never commit live keys to Git**
- Use Netlify's environment variables for sensitive data
- In Netlify dashboard: Site settings > Environment variables

### **4.2 HTTPS Only**
- Stripe requires HTTPS for live payments
- Netlify provides HTTPS by default ✅

### **4.3 Domain Verification**
- Add your domain to Stripe's allowed domains
- In Stripe Dashboard: Settings > Payment methods > Additional settings

## 🧪 **Step 5: Testing Live Payments**

### **5.1 Test Cards (Live Mode)**
- **Success**: Use real cards with small amounts ($1-5)
- **Decline**: Use cards with insufficient funds
- **3D Secure**: Use cards that trigger 3D Secure

### **5.2 Monitor Transactions**
- Check Stripe Dashboard for live transactions
- Monitor Netlify function logs
- Test the complete flow: add to cart → checkout → payment → success page

## 📊 **Step 6: Post-Deployment Checklist**

- [ ] Live Stripe keys implemented
- [ ] Return URL updated to production domain
- [ ] Netlify functions deployed
- [ ] HTTPS enabled (automatic with Netlify)
- [ ] Test payment with real card
- [ ] Verify success page works
- [ ] Check Stripe Dashboard for transactions
- [ ] Monitor error logs

## 🚨 **Important Notes**

1. **Test thoroughly** before going live
2. **Start with small amounts** for initial transactions
3. **Monitor logs** for any errors
4. **Keep test keys** for development
5. **Backup your code** before deployment

## 🆘 **Troubleshooting**

**Common Issues:**
- **CORS errors**: Ensure Netlify functions have proper headers
- **Payment failures**: Check Stripe Dashboard for error details
- **Function timeouts**: Optimize function code
- **Domain issues**: Verify domain in Stripe settings

**Need Help?**
- Stripe Support: [support.stripe.com](https://support.stripe.com)
- Netlify Support: [netlify.com/support](https://netlify.com/support)
