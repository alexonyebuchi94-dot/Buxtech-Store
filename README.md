BuxTech Store

BuxTech is a Lagos online store for 100% brand-new tech: laptops, desktops, laptop and desktop accessories and parts, tech gadgets and gaming gadgets. Sealed products, fixed prices, 1-year warranty and fast Lagos delivery. Built for the Nigerian market.

Stack
Frontend: React + Vite + Tailwind (/frontend), hosted on Vercel
Backend: Node.js + Express (/backend), hosted on Render
Database: MongoDB Atlas
Payments: Paystack (pay now by card, bank transfer or USSD)
Sign-in: email and password, plus Sign in with Google
Environment variables (names only, never commit real values)

Render (backend): MONGODB_URI, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, FRONTEND_URL, PAYSTACK_SECRET_KEY, PAYSTACK_PUBLIC_KEY, GOOGLE_CLIENT_ID, RESEND_API_KEY, EMAIL_FROM, TERMII_API_KEY, TERMII_SENDER_ID

Vercel (frontend): VITE_API_BASE_URL, VITE_GOOGLE_CLIENT_ID, VITE_CLOUDINARY_CLOUD_NAME, VITE_CLOUDINARY_UPLOAD_PRESET

Run locally
bash
# backend
cd backend && npm install && npm start

# frontend
cd frontend && npm install && npm run dev
Deploy
Render: Root Directory backend, Build Command npm install, Start Command npm start
Vercel: Root Directory frontend
Admin

Sign in at /admin with the admin account set in the backend environment variables.
