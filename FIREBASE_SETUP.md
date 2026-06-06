# Firebase Setup Guide for ISDN System

## Overview
This guide will help you set up Firebase for the ISDN Sales Distribution & Delivery Management System.

## Prerequisites
- Firebase account (free tier works fine)
- Firebase CLI installed: `npm install -g firebase-tools`

---

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name it "ISDN System" (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

---

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** authentication
3. Click "Save"

### Create Demo Users

In the **Authentication** → **Users** tab, manually add these demo users:

| Email | Password | UID (auto-generated) |
|-------|----------|---------------------|
| `admin@isdn.com` | `demo123` | Copy the UID |
| `customer@isdn.com` | `demo123` | Copy the UID |
| `rep@isdn.com` | `demo123` | Copy the UID |
| `clerk@isdn.com` | `demo123` | Copy the UID |
| `logistics@isdn.com` | `demo123` | Copy the UID |
| `driver@isdn.com` | `demo123` | Copy the UID |
| `accounts@isdn.com` | `demo123` | Copy the UID |

---

## Step 3: Enable Firestore Database

1. Go to **Firestore Database**
2. Click "Create database"
3. Choose **Start in production mode**
4. Select your preferred region (closest to your users)
5. Click "Enable"

---

## Step 4: Deploy Security Rules

### Option A: Via Firebase Console
1. Go to **Firestore Database** → **Rules** tab
2. Copy the contents of `firestore.rules` from this project
3. Paste into the Rules editor
4. Click "Publish"

### Option B: Via Firebase CLI
```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project (if not already done)
firebase init firestore

# Deploy the rules
firebase deploy --only firestore:rules
```

---

## Step 5: Set Up User Roles in Firestore

After deploying security rules, manually create user role documents:

1. Go to **Firestore Database** → **Data** tab
2. Create a collection called `users`
3. For each demo user, add a document with their UID as the document ID:

```javascript
// Document ID: <UID from Authentication>
{
  email: "admin@isdn.com",
  role: "admin",
  displayName: "System Administrator",
  createdAt: <timestamp>,
  lastLogin: <timestamp>
}
```

**Role values:**
- `admin` - System Administrator
- `customer` - Retail Customer
- `rep` - Sales Representative
- `clerk` - RDC Inventory Clerk
- `logistics` - Logistics Officer
- `driver` - Delivery Driver
- `accounts` - Accounts Officer

---

## Step 6: Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click the **Web** icon (`</>`)
4. Register your app (name it "ISDN Web App")
5. Copy the `firebaseConfig` object

---

## Step 7: Update Environment Variables

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here
```

---

## Step 8: Update Firebase Configuration

Update `src/lib/firebase.ts` with your config:

```typescript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};
```

---

## Step 9: Initialize Sample Data (Optional)

You can use the Firebase Console to manually add sample data:

### Products Collection
```javascript
// Collection: products
{
  id: "P001",
  name: "Premium Beverage 500ml",
  category: "Beverages",
  price: 150,
  stock: 1240,
  status: "In Stock",
  description: "Premium quality beverage"
}
```

### Orders Collection
```javascript
// Collection: orders
{
  orderId: "ORD-7725",
  customerId: "<customer_uid>",
  customerName: "Retail Customer",
  items: [...],
  total: 145600,
  status: "Processing",
  createdAt: <timestamp>,
  rdcId: "North RDC"
}
```

---

## Step 10: Test the Integration

1. Restart your dev server: `npm run dev -- -p 3001`
2. Navigate to `http://localhost:3001`
3. Try logging in with a Firebase account (not demo mode)
4. Verify that authentication works
5. Check that Firestore data loads correctly

---

## Troubleshooting

### Authentication Errors
- Ensure Email/Password is enabled in Firebase Console
- Check that environment variables are correct
- Verify `.env.local` file exists and is not in `.gitignore`

### Firestore Permission Denied
- Verify security rules are deployed
- Check that user has correct role in `users` collection
- Ensure user document exists with matching UID

### Demo Mode Still Active
- The app will prioritize demo mode if credentials match demo accounts
- To force Firebase auth, use different email addresses
- Demo mode works independently of Firebase setup

---

## Security Considerations

1. **Never commit `.env.local`** - Add it to `.gitignore`
2. **Use environment-specific configs** for dev/staging/production
3. **Regularly review Firestore security rules**
4. **Enable Firebase App Check** for production
5. **Set up Firebase budget alerts** to avoid unexpected costs

---

## Production Deployment

When deploying to production:

1. Set environment variables in your hosting platform
2. Deploy Firestore rules: `firebase deploy --only firestore:rules`
3. Enable Firebase App Check
4. Set up Cloud Functions for server-side operations
5. Configure custom domain in Firebase Hosting
6. Enable Firebase Analytics for monitoring

---

## Cost Estimates (Firebase Free Tier)

- **Authentication:** 50,000 MAU free
- **Firestore:** 1GB storage, 50K reads/day, 20K writes/day
- **Sufficient for:** Small to medium deployments with <1000 daily users

For larger deployments, upgrade to Blaze (pay-as-you-go) plan.

---

## Support

For Firebase-specific issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)

For ISDN system issues:
- Check the implementation plan and walkthrough docs
- Review console logs for detailed error messages
