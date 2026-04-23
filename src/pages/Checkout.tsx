import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function Checkout() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const order = await api<{ id: string; total: number }>('/api/commerce/orders', {
        method: 'POST', body: JSON.stringify({ shippingAddress: address }),
      });
      const payment = await api<{ url?: string }>('/api/pay/checkout', {
        method: 'POST', body: JSON.stringify({ orderId: order.id, method: 'stripe', amount: order.total, description: `Alan's Shop Order ${order.id}` }),
      });
      if (payment.url) { window.location.href = payment.url; }
      else { navigate(`/order-success?orderId=${order.id}`); }
    } catch (err: any) {
      alert(err.message || 'Checkout failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>
      <form onSubmit={handleCheckout} className="bg-white rounded-2xl border border-pastel-green/20 shadow-sm p-8">
        <label className="block text-sm font-medium text-gray-600 mb-2">Shipping Address</label>
        <textarea value={address} onChange={e => setAddress(e.target.value)} required rows={3}
          className="w-full p-3 border border-gray-200 rounded-xl mb-6 focus:ring-2 focus:ring-primary-300 outline-none text-sm" placeholder="Enter your shipping address" />
        <button type="submit" disabled={loading}
          className="w-full bg-primary-500 text-white py-3 rounded-full font-semibold hover:bg-primary-600 disabled:opacity-50 transition">
          {loading ? 'Processing...' : 'Pay with Stripe 💳'}
        </button>
      </form>
    </div>
  );
}
