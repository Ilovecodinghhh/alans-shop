// === Auth ===
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'editor';
  createdAt: number;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: Pick<User, 'id' | 'email' | 'role'>;
}

// === Commerce ===
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded';

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  shippingAddress?: string;
  createdAt: number;
  updatedAt: number;
}

// === Payment ===
export interface CheckoutResponse {
  sessionId?: string;
  url?: string;
  method: string;
}

// === AI ===
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  reply: string;
  action: string | null;
  data: Record<string, any> | null;
  conversationId: string;
}

// === Admin ===
export interface DashboardStats {
  totalUsers: number;
  activeToday: number;
  totalOrders: number;
  pendingOrders: number;
  revenue: { today: number; week: number; month: number };
  topProducts: { name: string; sold: number; revenue: number }[];
  recentActivity: { type: string; message: string; time: number }[];
}
