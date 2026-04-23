export default function Products() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Product Management</h1>
      <p className="text-gray-500 mb-8">Add, edit, and manage your product catalog</p>
      <div className="bg-white rounded-2xl border border-pastel-green/20 p-8 text-center text-gray-400">
        <p className="text-lg mb-2">📦</p>
        <p>Product management UI — connect to your database to manage products here.</p>
        <p className="text-sm mt-2">Currently using the demo catalog from the Commerce module.</p>
      </div>
    </div>
  );
}
