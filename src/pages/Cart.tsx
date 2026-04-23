import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { Cart as CartType } from '../lib/types';

export default function Cart() {
  const [cart, setCart] = useState<CartType | null>(null);

  const loadCart = () => api<CartType>('/api/commerce/cart').then(setCart).catch(() => {});
  useEffect(() => { loadCart(); }, []);

  const updateQty = async (productId: string, quantity: number) => {
    await api('/api/commerce/cart/update', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
    loadCart();
  };

  if (!cart) return <div className="text-center py-20 text-gray-400">Loading cart...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Cart</h1>
      {cart.items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg mb-4">Your cart is empty</p>
          <Link to="/shop" className="text-primary-600 hover:underline">Browse products →</Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {cart.items.map(item => (
              <div key={item.productId} className="bg-white rounded-2xl border border-pastel-green/20 p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800">{item.name}</h3>
                  <p className="text-primary-600 font-medium">${item.price}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 transition text-sm">−</button>
                  <span className="font-medium w-8 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 transition text-sm">+</button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 bg-white rounded-2xl border border-pastel-green/20 p-6 flex items-center justify-between">
            <span className="text-xl font-bold text-gray-800">Total: ${cart.total.toFixed(2)}</span>
            <Link to="/checkout" className="bg-primary-500 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-600 transition">
              Checkout →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
