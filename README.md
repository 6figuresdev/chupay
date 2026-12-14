# JackwaycynotaDev Affiliates Portal

A pixel-close clone of the ByBit Affiliates dashboard, built with clean HTML/CSS/JS — ready to integrate into a MERN stack.

## Pages
- `login.html` — Login page with split layout (left preview panel + right form)
- `dashboard.html` — Main dashboard (Account Overview, Balance, Promotion Tools, Commission Tier, Recent Activity)
- `profile.html` — Profile/Welcome page (Security level, Sign-up page status, Personal Info, Social links)

## MERN Integration Guide

### Frontend (React)
Convert each HTML file into a React component:
```
src/
  pages/
    Login.jsx        ← login.html
    Dashboard.jsx    ← dashboard.html
    Profile.jsx      ← profile.html
  components/
    Sidebar.jsx
    Topbar.jsx
    StatCard.jsx
    BalanceCard.jsx
```

### Backend (Express + Node)
```
server/
  routes/
    auth.js          ← POST /api/login, POST /api/logout
    stats.js         ← GET /api/stats?period=1Y
    balance.js       ← GET /api/balance
    referral.js      ← GET /api/referral, POST /api/referral/personalize
  models/
    User.js
    Transaction.js
    Referral.js
```

### Database (MongoDB)
Collections:
- `users` — profile info, AID, tier, commission rate
- `transactions` — commission entries, withdrawals
- `referrals` — sign-ups, FTDs, trading volume per referral

### Auth
Use JWT (jsonwebtoken) + bcrypt for password hashing.
Protect all dashboard routes with an `authMiddleware`.

## Color Variables
```css
--gold: #F0B429
--green: #1DB886
--red: #E24B4A
--dark: #0d0f14
```

## Icons
Uses Tabler Icons CDN: https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css

## Fonts
- Syne (headings) — Google Fonts
- DM Sans (body) — Google Fonts
