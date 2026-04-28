# 🧺 FreshPress — Mini Laundry Order Management System

A lightweight, full-featured order management system for dry cleaning stores. Built with Node.js + Express (backend API) and a single-file HTML/JS frontend. No database required — uses in-memory storage.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js >= 16.x
- npm

### Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/freshpress-laundry-oms.git
cd freshpress-laundry-oms

# 2. Install dependencies
npm install

# 3. Start the server
npm start
# OR for auto-reload during development:
npm run dev
```

Server starts at: **http://localhost:3000**

The frontend (single HTML file) is served at the root `/` and auto-connects to the API.

### Quick Test (no install needed)
Open `public/index.html` directly in your browser — it works fully standalone using in-memory JS (no server needed for the UI demo).

---

## ✅ Features Implemented

### Core
| Feature | Status |
|---|---|
| Create Order (name, phone, garments, qty, price) | ✅ |
| Auto-calculate total bill | ✅ |
| Generate unique Order ID (e.g. `FP-M3X9K2`) | ✅ |
| Order status: RECEIVED → PROCESSING → READY → DELIVERED | ✅ |
| Update order status via API & UI | ✅ |
| List all orders | ✅ |
| Filter by status | ✅ |
| Filter by customer name / phone | ✅ |
| Dashboard: total orders, revenue, orders per status | ✅ |

### Bonus
| Feature | Status |
|---|---|
| Simple HTML/JS Frontend (no framework needed) | ✅ |
| Estimated delivery date (defaults to +3 days) | ✅ |
| Search by garment type | ✅ |
| Price catalog endpoint | ✅ |
| Seed data for demo | ✅ |
| Postman collection | ✅ |

---

## 📡 API Reference

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### `GET /api/dashboard`
Returns total orders, total revenue, orders per status, and 5 recent orders.

```json
{
  "total": 5,
  "revenue": 1430,
  "byStatus": {
    "RECEIVED": 1,
    "PROCESSING": 2,
    "READY": 1,
    "DELIVERED": 1
  },
  "recentOrders": [...]
}
```

---

#### `GET /api/catalog`
Returns the hardcoded price list.

```json
{
  "catalog": {
    "Shirt": 50,
    "Pants": 60,
    "Saree": 120,
    ...
  }
}
```

---

#### `POST /api/orders`
Create a new order.

**Request Body:**
```json
{
  "name": "Rahul Sharma",
  "phone": "9876543210",
  "garments": [
    { "type": "Shirt", "qty": 3 },
    { "type": "Saree", "qty": 1, "price": 120 }
  ],
  "deliveryDate": "2026-05-05"
}
```
- `price` is optional — falls back to the catalog price if omitted.
- `deliveryDate` is optional — defaults to 3 days from now.

**Response `201`:**
```json
{
  "success": true,
  "order": {
    "id": "FP-M3X9K2",
    "name": "Rahul Sharma",
    "phone": "9876543210",
    "garments": [...],
    "total": 270,
    "status": "RECEIVED",
    "deliveryDate": "2026-05-05",
    "createdAt": "2026-04-28T10:00:00.000Z"
  }
}
```

---

#### `GET /api/orders`
List all orders. Supports query params:

| Param | Example | Description |
|---|---|---|
| `status` | `?status=READY` | Filter by status |
| `search` | `?search=rahul` | Search name, phone, order ID |
| `garment` | `?garment=saree` | Filter by garment type (bonus) |

---

#### `GET /api/orders/:id`
Fetch a single order by ID.

---

#### `PATCH /api/orders/:id/status`
Update order status.

**Request Body:**
```json
{ "status": "PROCESSING" }
```

Valid values: `RECEIVED`, `PROCESSING`, `READY`, `DELIVERED`

---

## 🤖 AI Usage Report

### Tools Used
- **Claude (Anthropic)** — primary scaffolding, UI generation, API design

---

### Sample Prompts Used

**1. Initial scaffold**
> "Build a Mini Laundry Order Management System with Node.js + Express. In-memory storage. Endpoints: create order, update status, list/filter orders, dashboard stats. Include seed data."

**2. Frontend UI**
> "Build a beautiful single-file HTML frontend for the laundry OMS. Sidebar navigation, dashboard with stat cards, orders table with filters, create order modal with dynamic garment rows and live bill preview. Aesthetic: warm editorial, DM Serif Display + DM Sans fonts, earthy tones."

**3. Garment auto-pricing**
> "When a garment type is selected in the dropdown, auto-fill the price field from the catalog. Make the price field editable but default to catalog values."

**4. Status stepper**
> "Add a visual status stepper inside the order detail modal — 4 clickable steps (RECEIVED → PROCESSING → READY → DELIVERED) that update the order status on click."

---

### What AI Got Right
- Full Express route structure with proper validation on the first pass
- The modal + dynamic garment rows logic was generated correctly
- Live bill preview calculation worked without bugs
- Badge/status color mapping was clean

### What AI Got Wrong / What I Fixed
- **Price auto-fill on garment select**: AI initially didn't wire up the `change` event on the `<select>` inside dynamically created rows. Fixed by attaching the event listener right after `innerHTML` injection.
- **UUID dependency**: AI used `uuid` but the HTML frontend doesn't need it — switched to `Date.now().toString(36)` for order IDs in the backend, which is simpler and has no dependency.
- **CORS**: AI forgot to add `cors()` middleware in the initial scaffold — added manually.
- **Filter reset**: The "Clear filters" button wasn't re-rendering the table. Added explicit `render()` call after clearing state.
- **Modal close on overlay click**: AI put the event listener inside the render loop, causing duplicate handlers. Moved it to a one-time `DOMContentLoaded` block.

---

## ⚖️ Tradeoffs

### What I Skipped
- **Database** — used in-memory store. Data resets on server restart. Adding MongoDB/SQLite would be a 1-hour addition.
- **Authentication** — no login/auth. Would add JWT + a simple users table next.
- **Input sanitization** — basic validation only; no XSS protection for a production app.
- **Pagination** — all orders returned at once. Fine for a store with <1000 orders, would add limit/offset for scale.
- **Tests** — no unit/integration tests written. Would add Jest + supertest next.

### What I'd Improve With More Time
1. **Persist to SQLite or MongoDB** — one `orders` collection, trivial to add
2. **Auth** — basic email+password with JWT, protect all `/api` routes
3. **WhatsApp / SMS notification** on status change (Twilio)
4. **Print invoice** — generate a PDF bill for the customer
5. **Deploy to Railway/Render** — would take ~10 minutes with this setup
6. **Dark mode toggle** in the UI

---

## 📁 Project Structure

```
freshpress-laundry-oms/
├── server.js          # Express API (all routes + in-memory store)
├── package.json
├── README.md
├── freshpress.postman_collection.json
└── public/
    └── index.html     # Full frontend (works standalone too)
```
