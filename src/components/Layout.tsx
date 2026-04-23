import { Link } from 'react-router-dom';
import { getUser, logout, isAdmin } from '../lib/auth';
import ChatWidget from './ChatWidget';

export default function Layout({ children }: { children: React.ReactNode }) {
  const user = getUser();

  return (
    <div className="min-h-screen bg-pastel-cream">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-pastel-green/30 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-primary-700">🌿 Alan's Shop</Link>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/shop" className="text-gray-600 hover:text-primary-700 transition">Shop</Link>
            <Link to="/cart" className="text-gray-600 hover:text-primary-700 transition">🛒 Cart</Link>
            <Link to="/chat" className="text-gray-600 hover:text-primary-700 transition">💬 Help</Link>
            {user ? (
              <>
                {isAdmin() && <Link to="/admin" className="text-gray-600 hover:text-primary-700 transition">Admin</Link>}
                <span className="text-gray-400 text-xs">{user.email}</span>
                <button onClick={logout} className="text-gray-400 hover:text-red-400 transition text-xs">Sign out</button>
              </>
            ) : (
              <Link to="/login" className="bg-primary-500 text-white px-4 py-1.5 rounded-full text-sm hover:bg-primary-600 transition">Sign in</Link>
            )}
          </div>
        </div>
      </nav>
      <main>{children}</main>
      <footer className="bg-white/60 border-t border-pastel-green/20 py-8 mt-16 text-center text-sm text-gray-400">
        © 2026 Alan's Shop · Made with 🌿
      </footer>
      <ChatWidget />
    </div>
  );
}
