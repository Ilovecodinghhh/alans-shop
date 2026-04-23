import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../lib/auth';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(email, password, name);
      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-pastel-green/20">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Create Account</h2>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Name" required
          className="w-full p-3 border border-gray-200 rounded-xl mb-4 focus:ring-2 focus:ring-primary-300 outline-none text-sm" />
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required
          className="w-full p-3 border border-gray-200 rounded-xl mb-4 focus:ring-2 focus:ring-primary-300 outline-none text-sm" />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (min 8 chars)" required minLength={8}
          className="w-full p-3 border border-gray-200 rounded-xl mb-6 focus:ring-2 focus:ring-primary-300 outline-none text-sm" />
        <button type="submit" disabled={loading}
          className="w-full bg-primary-500 text-white py-3 rounded-full font-semibold hover:bg-primary-600 disabled:opacity-50 transition">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
        <p className="text-center mt-4 text-gray-500 text-sm">
          Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
