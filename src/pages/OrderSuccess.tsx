import { Link, useSearchParams } from 'react-router-dom';

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center bg-white rounded-2xl border border-pastel-green/20 shadow-sm p-12 max-w-md">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-2">Thank you for your purchase.</p>
        {orderId && <p className="text-sm text-gray-400 mb-6">Order ID: {orderId}</p>}
        <Link to="/shop" className="bg-primary-500 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-600 transition inline-block">
          Continue Shopping →
        </Link>
      </div>
    </div>
  );
}
