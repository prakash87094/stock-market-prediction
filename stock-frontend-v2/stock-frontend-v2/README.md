# StockIQ — Frontend

A production-ready frontend for the Big Data Stock Market Analytics app.

## Pages

| File | Route | Description |
|------|-------|-------------|
| `login.html` | `/login.html` | Sign in & Register |
| `index.html` | `/` | Dashboard — stats, movers, predictions |
| `stocks.html` | `/stocks.html` | Browse & search all stocks |
| `watchlist.html` | `/watchlist.html` | Personal watchlist with signals |
| `portfolio.html` | `/portfolio.html` | Holdings, P&L, allocation |
| `predictions.html` | `/predictions.html` | ML signals + async prediction requests |

## Running locally

Just open `login.html` in a browser — no build step needed.

Or use a local server (recommended to avoid CORS issues with future API):
```bash
# Python
python -m http.server 3000

# Node
npx serve .
```
Then visit: http://localhost:3000/login.html

## Connecting to the FastAPI backend

In `js/app.js`, update the API_BASE:
```js
const API_BASE = 'http://localhost:8000';  // your FastAPI server
```

Then replace the MOCK data calls with real API calls. Each function shows a comment:
```js
// MOCK: replace with → await api('/watchlist', { method:'POST', body:JSON.stringify({stock_id:id}) })
```

## Auth flow

- Tokens stored in `localStorage` (swap to `HttpOnly` cookies for production)
- `Auth.requireAuth()` redirects to login if not authenticated
- `api()` wrapper auto-attaches the Bearer token to every request

## File structure

```
stock-frontend/
├── css/
│   └── style.css          ← All global styles & design tokens
├── js/
│   ├── app.js             ← API wrapper, Auth, helpers, MOCK data
│   └── layout.js          ← Shared nav template (optional)
├── login.html
├── index.html
├── stocks.html
├── watchlist.html
├── portfolio.html
├── predictions.html
└── README.md
```

## Design system

- **Font**: Instrument Serif (headings) + DM Mono (data) + DM Sans (body)
- **Theme**: Dark finance aesthetic with teal accent (`#00d4a8`)
- **Signals**: Green = BUY, Red = SELL, Amber = HOLD
- All via CSS custom properties in `style.css`
