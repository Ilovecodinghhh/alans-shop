import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-pastel-green via-pastel-mint to-pastel-cream py-24 text-center">
        <h1 className="text-5xl font-bold text-primary-900 mb-4">Welcome to Alan's Shop</h1>
        <p className="text-lg text-primary-700/80 mb-8 max-w-xl mx-auto">Curated essentials, delivered with care. Quality products, fair prices, and an AI assistant to help you find exactly what you need.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/shop" className="bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition shadow-md">
            Browse Shop →
          </Link>
          <Link to="/chat" className="bg-white text-primary-700 px-8 py-3 rounded-full font-semibold hover:bg-primary-50 transition border border-primary-300">
            Talk to AI 💬
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto py-16 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { emoji: '🎧', title: 'Premium Products', desc: 'Hand-picked electronics, accessories, and home essentials.' },
          { emoji: '🤖', title: 'AI Assistant', desc: 'Get instant help finding products, tracking orders, or getting recommendations.' },
          { emoji: '🚚', title: 'Free Shipping', desc: 'Free delivery on orders over $100. Easy 30-day returns.' },
        ].map((f, i) => (
          <div key={i} className="bg-white rounded-2xl p-8 text-center border border-pastel-green/20 shadow-sm hover:shadow-md transition">
            <div className="text-4xl mb-4">{f.emoji}</div>
            <h3 className="font-semibold text-lg text-gray-800 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
