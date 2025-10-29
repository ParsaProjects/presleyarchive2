# 🚀 Secure Deployment Guide for presleyarchive.com

## **🔒 Security First - No Sensitive Keys in Code!**

### **1. Get Your Live Stripe Keys**
- Go to [Stripe Dashboard](https://dashboard.stripe.com/)
- Switch to "Live mode" 
- Copy your Live keys:
  - **Publishable**: `pk_live_...`
  - **Secret**: `sk_live_...`

### **2. Set Up Environment Variables**

**For Local Development:**
1. Copy `env.example` to `.env`
2. Add your keys to `.env`:
```bash
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_live_publishable_key_here
STRIPE_SECRET_KEY=sk_live_your_live_secret_key_here
```

**For Netlify Production:**
1. Go to your Netlify dashboard
2. Site settings > Environment variables
3. Add these variables:
   - `VITE_STRIPE_PUBLISHABLE_KEY` = `pk_live_your_live_publishable_key_here`
   - `STRIPE_SECRET_KEY` = `sk_live_your_live_secret_key_here`

### **3. Code is Already Updated!**
✅ All sensitive keys now use environment variables
✅ `.gitignore` excludes `.env` files from Git
✅ `env.example` shows what variables are needed

### **3. Deploy to Netlify**

**Option A: Git Integration (Recommended)**
1. Push your updated code to GitHub
2. Netlify will automatically redeploy

**Option B: Manual Deploy**
1. Run: `npm run build`
2. Go to your Netlify dashboard
3. Drag the `dist` folder to deploy

### **4. Test Live Payments**
- Use a real credit card with small amount ($1-5)
- Check Stripe Dashboard for transactions
- Verify success page works

## **Files Created/Modified:**
- ✅ `netlify/functions/create-checkout-session.js` - Handles payment creation
- ✅ `netlify/functions/session-status.js` - Checks payment status  
- ✅ `netlify.toml` - Netlify configuration
- ✅ `src/components/StripeCheckout.jsx` - Update with live key
- ✅ `DEPLOYMENT_GUIDE.md` - Full deployment guide

## **What's Your Netlify Site URL?**
I need to know your site URL to update the return URL properly.
