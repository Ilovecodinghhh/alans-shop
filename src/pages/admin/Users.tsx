import { useState, useEffect } from 'react';
import { api } from '../../lib/api';

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  useEffect(() => { api<{ users: any[] }>('/api/admin/users').then(d => setUsers(d.users)).catch(() => {}); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">User Management</h1>
      <p className="text-gray-500 mb-8">View and manage registered users</p>
      <div className="bg-white rounded-2xl border border-pastel-green/20 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-pastel-mint/30">
            <tr>
              <th className="text-left p-4 text-gray-600 font-medium">Name</th>
              <th className="text-left p-4 text-gray-600 font-medium">Email</th>
              <th className="text-left p-4 text-gray-600 font-medium">Role</th>
              <th className="text-left p-4 text-gray-600 font-medium">Orders</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-pastel-green/10">
                <td className="p-4 text-gray-800">{u.name}</td>
                <td className="p-4 text-gray-500">{u.email}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span></td>
                <td className="p-4 text-gray-500">{u.orderCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
