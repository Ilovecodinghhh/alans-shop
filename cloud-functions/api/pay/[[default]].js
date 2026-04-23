import express from 'express';

const app = express();
app.use('/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// ── Checkout ────────────────────────────────────────────────
app.post('/checkout', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { orderId, method = 'stripe' } = req.body;
  if (!orderId) return res.status(400).json({ error: 'orderId required' });
  try {
    switch (method) {
      case 'stripe': return await handleStripeCheckout(req, res, orderId, userId);
      case 'alipay': return res.json({ method: 'alipay', orderId, message: 'Alipay stub — configure ALIPAY_APP_ID in env', redirectUrl: null });
      case 'wechatpay': return res.json({ method: 'wechatpay', orderId, message: 'WechatPay stub — configure WECHAT_MCH_ID in env', prepayId: null });
      default: return res.status(400).json({ error: `Unsupported method: ${method}` });
    }
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
});

async function handleStripeCheckout(req, res, orderId, userId) {
  const stripe = (await import('stripe')).default(process.env.STRIPE_SECRET_KEY);
  const { amount, currency = 'usd', description } = req.body;
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{ price_data: { currency, product_data: { name: description || `Order ${orderId}` }, unit_amount: Math.round(amount * 100) }, quantity: 1 }],
    mode: 'payment',
    success_url: `${process.env.SITE_URL}/order-success?orderId=${orderId}`,
    cancel_url: `${process.env.SITE_URL}/cart`,
    metadata: { orderId, userId },
  });
  res.json({ sessionId: session.id, url: session.url });
}

// ── Stripe Webhook ──────────────────────────────────────────
app.post('/webhook/stripe', async (req, res) => {
  const stripe = (await import('stripe')).default(process.env.STRIPE_SECRET_KEY);
  const sig = req.headers['stripe-signature'];
  let event;
  try { event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET); }
  catch (err) { return res.status(400).send(`Webhook Error: ${err.message}`); }

  if (event.type === 'checkout.session.completed') {
    const { orderId } = event.data.object.metadata;
    console.log(`✅ Payment succeeded for order: ${orderId}`);
  }
  res.json({ received: true });
});

// ── Payment Status ──────────────────────────────────────────
app.get('/status/:orderId', (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  res.json({ orderId: req.params.orderId, status: 'pending', method: null, paidAt: null });
});

// ── Refund ──────────────────────────────────────────────────
app.post('/refund', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { orderId, reason } = req.body;
  res.json({ orderId, refundStatus: 'processing', reason });
});

function getUserId(req) {
  try { const token = req.headers['x-auth-token']; if (!token) return null; return JSON.parse(atob(token.split('.')[1])).sub; } catch { return null; }
}

export default app;
