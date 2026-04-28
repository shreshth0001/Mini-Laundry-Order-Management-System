/**
 * FreshPress — Mini Laundry Order Management System
 * Node.js + Express · In-Memory Storage
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// IN-MEMORY STORE
// ============================================================
let orders = [];

const STATUSES = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];

const PRICE_CATALOG = {
  'Shirt':       50,
  'Pants':       60,
  'T-Shirt':     40,
  'Saree':      120,
  'Suit (2pc)': 200,
  'Jacket':     150,
  'Kurta':       80,
  'Jeans':       70,
  'Bedsheet':   100,
  'Blanket':    180,
  'Curtain':    130,
  'Towel':       30,
};

// ============================================================
// HELPERS
// ============================================================
function generateOrderId() {
  return 'FP-' + Date.now().toString(36).toUpperCase();
}

function calcTotal(garments) {
  return garments.reduce((sum, g) => sum + (g.price * g.qty), 0);
}

function getDeliveryDate(daysFromNow = 3) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

// ============================================================
// SEED DATA
// ============================================================
const seedOrders = [
  { name: 'Priya Mehta',  phone: '9812345678', garments: [{ type:'Saree', qty:2, price:120 },{ type:'Shirt', qty:3, price:50 }], status:'DELIVERED' },
  { name: 'Rahul Singh',  phone: '9876543210', garments: [{ type:'Suit (2pc)', qty:1, price:200 },{ type:'Shirt', qty:2, price:50 }], status:'READY' },
  { name: 'Anjali Gupta', phone: '9988776655', garments: [{ type:'Kurta', qty:3, price:80 },{ type:'Pants', qty:2, price:60 }], status:'PROCESSING' },
  { name: 'Vikram Patel', phone: '9871234560', garments: [{ type:'Blanket', qty:2, price:180 },{ type:'Bedsheet', qty:3, price:100 }], status:'RECEIVED' },
];

seedOrders.forEach(s => {
  orders.push({
    id: generateOrderId(),
    ...s,
    total: calcTotal(s.garments),
    deliveryDate: getDeliveryDate(3),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
});

// ============================================================
// ROUTES
// ============================================================

// GET /api/catalog — price list
app.get('/api/catalog', (req, res) => {
  res.json({ catalog: PRICE_CATALOG });
});

// POST /api/orders — create order
app.post('/api/orders', (req, res) => {
  const { name, phone, garments, deliveryDate } = req.body;

  // Validation
  if (!name?.trim()) return res.status(400).json({ error: 'Customer name is required' });
  if (!phone?.trim() || !/^\d{10}$/.test(phone.trim()))
    return res.status(400).json({ error: 'Valid 10-digit phone number is required' });
  if (!Array.isArray(garments) || garments.length === 0)
    return res.status(400).json({ error: 'At least one garment is required' });

  for (const g of garments) {
    if (!g.type || !g.qty || g.qty < 1)
      return res.status(400).json({ error: `Invalid garment entry: ${JSON.stringify(g)}` });
    // Use catalog price if not provided
    g.price = g.price ?? PRICE_CATALOG[g.type] ?? 0;
  }

  const order = {
    id: generateOrderId(),
    name: name.trim(),
    phone: phone.trim(),
    garments,
    total: calcTotal(garments),
    status: 'RECEIVED',
    deliveryDate: deliveryDate || getDeliveryDate(3),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.unshift(order);
  res.status(201).json({ success: true, order });
});

// GET /api/orders — list orders with optional filters
app.get('/api/orders', (req, res) => {
  const { status, search, garment } = req.query;

  let list = [...orders];

  if (status && STATUSES.includes(status)) {
    list = list.filter(o => o.status === status);
  }

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(o =>
      o.name.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      o.id.toLowerCase().includes(q)
    );
  }

  // Bonus: filter by garment type
  if (garment) {
    const g = garment.toLowerCase();
    list = list.filter(o =>
      o.garments.some(item => item.type.toLowerCase().includes(g))
    );
  }

  res.json({ count: list.length, orders: list });
});

// GET /api/orders/:id — single order
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json({ order });
});

// PATCH /api/orders/:id/status — update status
app.patch('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status))
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });

  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  order.status = status;
  order.updatedAt = new Date().toISOString();
  res.json({ success: true, order });
});

// GET /api/dashboard — aggregated stats
app.get('/api/dashboard', (req, res) => {
  const total = orders.length;
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const byStatus = {};
  STATUSES.forEach(s => { byStatus[s] = orders.filter(o => o.status === s).length; });
  const recentOrders = orders.slice(0, 5);

  res.json({ total, revenue, byStatus, recentOrders });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================================
// START
// ============================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🧺 FreshPress API running at http://localhost:${PORT}`);
  console.log(`📋 Endpoints:`);
  console.log(`   GET    /api/dashboard`);
  console.log(`   GET    /api/catalog`);
  console.log(`   POST   /api/orders`);
  console.log(`   GET    /api/orders?status=RECEIVED&search=rahul&garment=shirt`);
  console.log(`   GET    /api/orders/:id`);
  console.log(`   PATCH  /api/orders/:id/status\n`);
});
