import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import type { Product } from '../lib/types';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api<Product>(`/api/commerce/products/${id}`)
      .then(setProduct)
      .catch(() => navigate('/shop'));
  }, [id]);

  const addToCart = async () => {
    setAdding(true);
    try {
      await api('/api/commerce/cart/add', { method: 'POST', body: JSON.stringify({ productId: id, quantity: 1 }) });
      navigate('/cart');
    } catch { alert('Please sign in to add items to cart'); }
    finally { setAdding(false); }
  };

  if (!product) return <div className="text-center py-20 text-gray-400">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-pastel-green/20 shadow-sm overflow-hidden md:flex">
        <div className="md:w-1/2 h-64 md:h-auto bg-pastel-mint/30 flex items-center justify-center text-8xl">🎁</div>
        <div className="p-8 md:w-1/2">
          <span className="text-xs uppercase tracking-wide text-primary-600 font-medium">{product.category}</span>
          <h1 className="text-3xl font-bold text-gray-800 mt-1 mb-3">{product.name}</h1>
          <p className="text-gray-500 mb-6">{product.description}</p>
          <div className="text-3xl font-bold text-primary-700 mb-6">${product.price}</div>
          <p className="text-sm text-gray-400 mb-6">{product.stock} in stock</p>
          <button onClick={addToCart} disabled={adding}
            className="w-full bg-primary-500 text-white py-3 rounded-full font-semibold hover:bg-primary-600 disabled:opacity-50 transition">
            {adding ? 'Adding...' : 'Add to Cart 🛒'}
          </button>
        </div>
      </div>
    </div>
  );
}
