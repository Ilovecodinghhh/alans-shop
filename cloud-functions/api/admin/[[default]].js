import express from 'express';

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const user = getUser(req);
  if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  req.adminUser = user;
  next();
});

// ── Dashboard Stats ─────────────────────────────────────────
app.get('/stats', async (req, res) => {
  res.json({
    totalUsers: 1250, activeToday: 89, totalOrders: 3420, pendingOrders: 15,
    revenue: { today: 4580, week: 28900, month: 112000 },
    topProducts: [
      { name: 'Premium Headphones', sold: 234, revenue: 69966 },
      { name: 'Smart Watch', sold: 156, revenue: 62244 },
      { name: 'Mechanical Keyboard', sold: 198, revenue: 31482 },
    ],
    recentActivity: [
      { type: 'order', message: 'New order #3421 — $299', time: Date.now() - 300000 },
      { type: 'user', message: 'New user registered: alice@example.com', time: Date.now() - 600000 },
      { type: 'payment', message: 'Payment confirmed for order #3420', time: Date.now() - 900000 },
    ],
    generatedAt: Date.now(),
  });
});

// ── Users ───────────────────────────────────────────────────
app.get('/users', (req, res) => {
  res.json({
    users: [
      { id: 'u001', email: 'alice@example.com', name: 'Alice', role: 'user', createdAt: Date.now() - 86400000 * 30, orderCount: 5 },
      { id: 'u002', email: 'bob@example.com', name: 'Bob', role: 'user', createdAt: Date.now() - 86400000 * 15, orderCount: 12 },
      { id: 'u003', email: 'admin@example.com', name: 'Admin', role: 'admin', createdAt: Date.now() - 86400000 * 90, orderCount: 0 },
    ],
    total: 3, page: 1,
  });
});

app.patch('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin', 'editor'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  res.json({ userId: req.params.id, role, updated: true });
});

app.delete('/users/:id', (req, res) => { res.json({ userId: req.params.id, deleted: true }); });

// ── Orders ──────────────────────────────────────────────────
app.get('/orders', (req, res) => { res.json({ orders: [], total: 0, page: 1 }); });
app.patch('/orders/:id/status', (req, res) => { res.json({ orderId: req.params.id, status: req.body.status, updated: true }); });

// ── Config ──────────────────────────────────────────────────
app.get('/config', async (req, res) => {
  res.json({
    site: { name: "Alan's Shop", tagline: 'Curated essentials, delivered with care', logo: '/logo.svg', primaryColor: '#a8d5ba', locale: 'en' },
    payment: { stripeEnabled: true, alipayEnabled: false, wechatPayEnabled: false, currency: 'USD' },
    ai: { enabled: true, model: 'gpt-4o-mini', systemPrompt: 'You are a helpful shopping assistant.', maxTokens: 500 },
    modules: { auth: true, commerce: true, pay: true, ai: true, admin: true },
  });
});

app.patch('/config/:section', async (req, res) => {
  const { section } = req.params;
  if (!['site', 'payment', 'ai', 'modules'].includes(section)) return res.status(400).json({ error: `Invalid section: ${section}` });
  res.json({ section, updated: true, message: 'Config updated. Changes take effect immediately.' });
});

// ── Modules ─────────────────────────────────────────────────
app.get('/modules', (req, res) => {
  res.json({ modules: [
    { name: 'auth', status: 'active', version: '1.0.0', type: 'edge-function', endpoint: '/api/auth' },
    { name: 'commerce', status: 'active', version: '1.0.0', type: 'cloud-function', endpoint: '/api/commerce' },
    { name: 'pay', status: 'active', version: '1.0.0', type: 'cloud-function', endpoint: '/api/pay' },
    { name: 'ai', status: 'active', version: '1.0.0', type: 'cloud-function', endpoint: '/api/ai' },
    { name: 'admin', status: 'active', version: '1.0.0', type: 'cloud-function', endpoint: '/api/admin' },
  ]});
});

app.get('/logs', (req, res) => { res.json({ logs: [], total: 0 }); });

function getUser(req) {
  try { const token = req.headers['x-auth-token']; if (!token) return null; return JSON.parse(atob(token.split('.')[1])); } catch { return null; }
}

export default app;
