# 🔒 Security Checklist for GitHub Deployment

## ✅ **Before Committing to GitHub:**

### **1. Sensitive Data Removed**
- [ ] No hardcoded Stripe keys in code
- [ ] No API keys in source files
- [ ] No passwords or secrets in code
- [ ] `.env` files are in `.gitignore`

### **2. Environment Variables Set Up**
- [ ] `env.example` file created with template
- [ ] Local `.env` file created (not committed)
- [ ] Netlify environment variables configured

### **3. Files Safe to Commit**
- [ ] `src/components/StripeCheckout.jsx` - Uses `import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY`
- [ ] `netlify/functions/create-checkout-session.js` - Uses `process.env.STRIPE_SECRET_KEY`
- [ ] `netlify/functions/session-status.js` - Uses `process.env.STRIPE_SECRET_KEY`
- [ ] `.gitignore` - Excludes sensitive files
- [ ] `env.example` - Template for environment variables

### **4. Files NOT Committed**
- [ ] `.env` - Contains actual keys
- [ ] `node_modules/` - Dependencies
- [ ] `dist/` - Build output

## 🚀 **Deployment Steps:**

### **Local Development:**
1. Copy `env.example` to `.env`
2. Add your test keys to `.env`
3. Run `npm run dev`

### **Production Deployment:**
1. Push code to GitHub (no sensitive data)
2. Set environment variables in Netlify dashboard
3. Deploy automatically

## 🔍 **What's Protected:**

| File | Status | Contains |
|------|--------|----------|
| `StripeCheckout.jsx` | ✅ Safe | Uses env var |
| `create-checkout-session.js` | ✅ Safe | Uses env var |
| `session-status.js` | ✅ Safe | Uses env var |
| `.env` | ❌ Excluded | Actual keys |
| `env.example` | ✅ Safe | Template only |

## 🚨 **Never Commit:**
- Stripe secret keys (`sk_live_...` or `sk_test_...`)
- API keys
- Passwords
- Database credentials
- `.env` files

## ✅ **Safe to Commit:**
- Environment variable names
- Code that reads from environment variables
- `env.example` template files
- `.gitignore` files
