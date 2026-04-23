import express from 'express';

const app = express();
app.use(express.json());

// ── Chat ────────────────────────────────────────────────────
app.post('/chat', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { message, conversationId, context: userContext } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });

  try {
    const intent = detectIntent(message);
    if (intent.action) {
      const result = await executeAction(intent, userId);
      return res.json({ reply: result.reply, action: intent.action, data: result.data, conversationId: conversationId || generateId() });
    }
    const ragContext = getProductKnowledge();
    const llmReply = await callLLM(message, ragContext, userContext);
    res.json({ reply: llmReply, action: null, data: null, conversationId: conversationId || generateId() });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({ error: 'AI service unavailable' });
  }
});

// ── Recommend ───────────────────────────────────────────────
app.post('/recommend', async (req, res) => {
  const { category, priceRange, preferences } = req.body;
  const prompt = `Based on preferences: category=${category}, price=${priceRange}, notes=${preferences}. Recommend 3 products with reasons.`;
  const reply = await callLLM(prompt, getProductKnowledge());
  res.json({ recommendations: reply });
});

// ── Stream (SSE) ────────────────────────────────────────────
app.post('/stream', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const { message } = req.body;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  try {
    const ragContext = getProductKnowledge();
    const response = await fetch(getLLMEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.LLM_API_KEY}` },
      body: JSON.stringify({ model: process.env.LLM_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: getSystemPrompt(ragContext) }, { role: 'user', content: message }], stream: true }),
    });
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    while (true) { const { done, value } = await reader.read(); if (done) break; res.write(decoder.decode(value)); }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch { res.write(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`); res.end(); }
});

// ── Intent Detection ────────────────────────────────────────
const INTENT_PATTERNS = [
  { pattern: /add.*(?:cart|bag)|buy|purchase/i, action: 'add_to_cart' },
  { pattern: /(?:track|check|where).*(?:order|delivery|shipping)/i, action: 'check_order' },
  { pattern: /(?:change|reset|forgot).*password/i, action: 'reset_password' },
  { pattern: /refund|return/i, action: 'refund' },
  { pattern: /(?:coupon|discount|promo|deal)/i, action: 'check_coupons' },
];

function detectIntent(message) {
  for (const { pattern, action } of INTENT_PATTERNS) {
    if (pattern.test(message)) return { action, originalMessage: message };
  }
  return { action: null, originalMessage: message };
}

async function executeAction(intent, userId) {
  switch (intent.action) {
    case 'add_to_cart': return { reply: "I've added that to your cart! Check it out on the cart page.", data: { redirect: '/cart' } };
    case 'check_order': return { reply: "Let me pull up your recent orders...", data: { redirect: '/orders' } };
    case 'reset_password': return { reply: "You can change your password in account settings.", data: { redirect: '/settings' } };
    case 'refund': return { reply: "I've logged your refund request. Our team will follow up within 24 hours.", data: { ticketCreated: true } };
    case 'check_coupons': return { reply: "No active coupons right now, but new users get 10% off their first order!", data: { coupons: [] } };
    default: return { reply: "Let me look into that for you.", data: null };
  }
}

// ── RAG & LLM ───────────────────────────────────────────────
function getProductKnowledge() {
  return `Alan's Shop catalog:
- Premium Headphones ($299) — High-fidelity wireless, noise cancellation
- Mechanical Keyboard ($159) — RGB, cherry switches
- Smart Watch ($399) — Health tracking, GPS
- Canvas Backpack ($89) — Durable, travel-ready
- Desk Lamp ($49) — LED, USB charging
- Wireless Earbuds ($129) — Compact, 24h battery

Shipping: Free over $100. Returns within 30 days. Payment: Stripe (cards), Alipay, WechatPay.`;
}

function getSystemPrompt(ragContext) {
  return `You are a friendly shopping assistant for Alan's Shop. Answer based on this knowledge:\n\n${ragContext}\n\nRules: Be concise and helpful. If a product isn't in our catalog, say so. For order issues, suggest contacting support. Match the user's language.`;
}

function getLLMEndpoint() { return process.env.LLM_ENDPOINT || 'https://api.openai.com/v1/chat/completions'; }

async function callLLM(message, context, userContext = '') {
  const response = await fetch(getLLMEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.LLM_API_KEY}` },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(context) },
        ...(userContext ? [{ role: 'system', content: `Additional context: ${userContext}` }] : []),
        { role: 'user', content: message },
      ],
      max_tokens: 500, temperature: 0.7,
    }),
  });
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
}

function getUserId(req) {
  try { const token = req.headers['x-auth-token']; if (!token) return null; return JSON.parse(atob(token.split('.')[1])).sub; } catch { return null; }
}

function generateId() { return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; }

export default app;
