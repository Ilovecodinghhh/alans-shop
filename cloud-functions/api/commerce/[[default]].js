import express from 'express';

const app = express();
app.use(express.json());

const carts = new Map();
const orders = new Map();

// ── Products ────────────────────────────────────────────────
app.get('/products', async (req, res) => {
  const products = getProductCatalog();
  const { category, search, page = 1, limit = 20 } = req.query;
  let filtered = products;
  if (category) filtered = filtered.filter(p => p.category === category);
  if (search) filtered = filtered.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + Number(limit));
  res.json({ products: paginated, total: filtered.length, page: Number(page), totalPages: Math.ceil(filtered.length / limit) });
});

app.get('/products/:id', (req, res) => {
  const product = getProductCatalog().find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// ── Cart ────────────────────────────────────────────────────
app.get('/cart', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const cart = carts.get(userId) || [];
  res.json({ items: cart, total: calculateCartTotal(cart), itemCount: cart.length });
});

app.post('/cart/add', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { productId, quantity = 1 } = req.body;
  const product = getProductCatalog().find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });
  const cart = carts.get(userId) || [];
  const existing = cart.find(item => item.productId === productId);
  if (existing) { existing.quantity += quantity; } else {
    cart.push({ productId, name: product.name, price: product.price, quantity, image: product.image });
  }
  carts.set(userId, cart);
  res.json({ items: cart, total: calculateCartTotal(cart) });
});

app.post('/cart/update', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { productId, quantity } = req.body;
  const cart = carts.get(userId) || [];
  if (quantity <= 0) { carts.set(userId, cart.filter(item => item.productId !== productId)); }
  else { const item = cart.find(i => i.productId === productId); if (item) item.quantity = quantity; }
  const updated = carts.get(userId) || [];
  res.json({ items: updated, total: calculateCartTotal(updated) });
});

app.delete('/cart/clear', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  carts.delete(userId);
  res.json({ items: [], total: 0 });
});

// ── Orders ──────────────────────────────────────────────────
const VALID_TRANSITIONS = {
  pending: ['paid', 'cancelled'], paid: ['shipped', 'refunded'],
  shipped: ['delivered', 'refunded'], delivered: ['completed', 'refunded'],
  completed: [], cancelled: [], refunded: [],
};

app.post('/orders', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const cart = carts.get(userId);
  if (!cart || cart.length === 0) return res.status(400).json({ error: 'Cart is empty' });
  const { shippingAddress } = req.body;
  const order = {
    id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId, items: [...cart], total: calculateCartTotal(cart),
    status: 'pending', shippingAddress: shippingAddress || null,
    createdAt: Date.now(), updatedAt: Date.now(),
  };
  orders.set(order.id, order);
  carts.delete(userId);
  res.status(201).json(order);
});

app.get('/orders', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const userOrders = [...orders.values()].filter(o => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  res.json({ orders: userOrders });
});

app.get('/orders/:id', (req, res) => {
  const userId = getUserId(req);
  const order = orders.get(req.params.id);
  if (!order || order.userId !== userId) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.patch('/orders/:id/status', (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const { status } = req.body;
  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) return res.status(400).json({ error: `Cannot transition from ${order.status} to ${status}`, allowed });
  order.status = status;
  order.updatedAt = Date.now();
  res.json(order);
});

// ── Helpers ─────────────────────────────────────────────────
function getUserId(req) {
  try { const token = req.headers['x-auth-token']; if (!token) return null; return JSON.parse(atob(token.split('.')[1])).sub; } catch { return null; }
}

function calculateCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getProductCatalog() {
  return [
    { id: 'prod_001', name: 'Premium Headphones', price: 299, category: 'electronics', stock: 50, image: '/images/headphones.jpg', description: 'High-fidelity wireless headphones with noise cancellation' },
    { id: 'prod_002', name: 'Mechanical Keyboard', price: 159, category: 'electronics', stock: 30, image: '/images/keyboard.jpg', description: 'RGB mechanical keyboard with cherry switches' },
    { id: 'prod_003', name: 'Smart Watch', price: 399, category: 'electronics', stock: 20, image: '/images/watch.jpg', description: 'Health tracking smartwatch with GPS' },
    { id: 'prod_004', name: 'Canvas Backpack', price: 89, category: 'accessories', stock: 100, image: '/images/backpack.jpg', description: 'Durable canvas travel backpack' },
    { id: 'prod_005', name: 'Desk Lamp', price: 49, category: 'home', stock: 80, image: '/images/lamp.jpg', description: 'LED desk lamp with USB charging port' },
    { id: 'prod_006', name: 'Wireless Earbuds', price: 129, category: 'electronics', stock: 60, image: '/images/earbuds.jpg', description: 'Compact wireless earbuds with 24h battery' },
  ];
}

export default app;
