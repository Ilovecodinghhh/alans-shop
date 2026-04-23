import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { Product } from '../lib/types';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ products: Product[] }>('/api/commerce/products')
      .then(data => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-400">Loading products...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Shop</h1>
      <p className="text-gray-500 mb-8">Browse our curated collection</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <Link key={product.id} to={`/product/${product.id}`}
            className="bg-white rounded-2xl border border-pastel-green/20 shadow-sm hover:shadow-md transition overflow-hidden group">
            <div className="h-48 bg-pastel-mint/30 flex items-center justify-center text-6xl group-hover:scale-105 transition">
              🎁
            </div>
            <div className="p-5">
              <h3 className="font-semibold text-gray-800 mb-1">{product.name}</h3>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{product.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-primary-700 font-bold text-lg">${product.price}</span>
                <span className="text-xs text-gray-400">{product.stock} in stock</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
