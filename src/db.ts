import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'coffee' | 'bakery';
  image_url?: string;
  created_at?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  points: number;
  created_at?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customer_id?: string | null;
  customer_name?: string | null;
  total_amount: number;
  points_earned: number;
  points_redeemed: number;
  items: OrderItem[];
  created_at?: string;
}

const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Espresso (Hot)', price: 50.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1510707577719-0d859e0a89cd?auto=format&fit=crop&q=80&w=200' },
  { id: 'p2', name: 'Espresso (Iced)', price: 60.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p3', name: 'Americano (Hot)', price: 55.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=200' },
  { id: 'p4', name: 'Americano (Iced)', price: 65.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p5', name: 'Latte (Hot)', price: 60.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p6', name: 'Latte (Iced)', price: 70.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=200' },
  { id: 'p7', name: 'Cappuccino (Hot)', price: 60.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=200' },
  { id: 'p8', name: 'Cappuccino (Iced)', price: 70.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&q=80&w=200' },
  { id: 'p9', name: 'Mocha (Iced)', price: 75.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200' },
  { id: 'p10', name: 'Caramel Macchiato (Iced)', price: 80.00, category: 'coffee', image_url: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&q=80&w=200' },
  { id: 'p11', name: 'Butter Croissant', price: 65.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p12', name: 'Chocolate Croissant', price: 75.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1549889943-3a4b4f083eab?auto=format&fit=crop&q=80&w=200' },
  { id: 'p13', name: 'Blueberry Cheesecake', price: 120.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1524351199679-46cddf530c04?auto=format&fit=crop&q=80&w=200' },
  { id: 'p14', name: 'Strawberry Tart', price: 110.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=200' },
  { id: 'p15', name: 'Brownie', price: 50.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p16', name: 'Chocolate Chip Cookie', price: 40.00, category: 'bakery', image_url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=200' },
];

const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'John Doe', phone: '0812345678', points: 120, created_at: new Date().toISOString() },
  { id: 'c2', name: 'Jane Smith', phone: '0898765432', points: 45, created_at: new Date().toISOString() },
  { id: 'c3', name: 'Bob Taylor', phone: '0865432109', points: 15, created_at: new Date().toISOString() }
];

const MOCK_ORDERS: Order[] = [
  {
    id: 'o1',
    customer_id: 'c1',
    customer_name: 'John Doe',
    total_amount: 185,
    points_earned: 2,
    points_redeemed: 0,
    items: [
      { id: 'p2', name: 'Espresso (Iced)', price: 60, quantity: 2 },
      { id: 'p11', name: 'Butter Croissant', price: 65, quantity: 1 }
    ],
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: 'o2',
    customer_id: null,
    customer_name: null,
    total_amount: 110,
    points_earned: 0,
    points_redeemed: 0,
    items: [
      { id: 'p3', name: 'Americano (Hot)', price: 55, quantity: 2 }
    ],
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
  }
];

// Helper to initialize local storage databases
const initLocalStorage = () => {
  if (!localStorage.getItem('coffee_pos_products')) {
    localStorage.setItem('coffee_pos_products', JSON.stringify(MOCK_PRODUCTS));
  }
  if (!localStorage.getItem('coffee_pos_customers')) {
    localStorage.setItem('coffee_pos_customers', JSON.stringify(MOCK_CUSTOMERS));
  }
  if (!localStorage.getItem('coffee_pos_orders')) {
    localStorage.setItem('coffee_pos_orders', JSON.stringify(MOCK_ORDERS));
  }
  if (!localStorage.getItem('coffee_pos_user')) {
    localStorage.setItem('coffee_pos_user', JSON.stringify(null));
  }
};

initLocalStorage();

// Local Storage helpers
const getLocalStorageItem = <T>(key: string): T => {
  return JSON.parse(localStorage.getItem(key) || '[]') as T;
};

const setLocalStorageItem = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const db = {
  // Auth Functions
  auth: {
    async signIn(email: string, password: string): Promise<{ data: { user: any } | null; error: any }> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        return { data, error };
      } else {
        // Mock Auth check
        if (email.trim() && password.length >= 6) {
          const mockUser = { id: 'mock-user-id', email, role: 'staff' };
          setLocalStorageItem('coffee_pos_user', mockUser);
          return { data: { user: mockUser }, error: null };
        } else {
          return {
            data: null,
            error: { message: 'Invalid credentials. Password must be at least 6 characters.' }
          };
        }
      }
    },

    async signUp(email: string, password: string): Promise<{ data: { user: any } | null; error: any }> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        return { data, error };
      } else {
        const mockUser = { id: 'mock-user-id-' + Math.random(), email, role: 'staff' };
        setLocalStorageItem('coffee_pos_user', mockUser);
        return { data: { user: mockUser }, error: null };
      }
    },

    async signOut(): Promise<{ error: any }> {
      if (isSupabaseConfigured() && supabase) {
        const { error } = await supabase.auth.signOut();
        return { error };
      } else {
        setLocalStorageItem('coffee_pos_user', null);
        return { error: null };
      }
    },

    async getCurrentUser(): Promise<any> {
      if (isSupabaseConfigured() && supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
      } else {
        return getLocalStorageItem<any>('coffee_pos_user') || null;
      }
    }
  },

  // Products functions
  products: {
    async getAll(): Promise<Product[]> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('name', { ascending: true });
        if (error) throw error;
        return data as Product[];
      } else {
        return getLocalStorageItem<Product[]>('coffee_pos_products');
      }
    },

    async create(product: Omit<Product, 'id' | 'created_at'>): Promise<Product> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('products')
          .insert(product)
          .select()
          .single();
        if (error) throw error;
        return data as Product;
      } else {
        const products = getLocalStorageItem<Product[]>('coffee_pos_products');
        const newProduct: Product = {
          ...product,
          id: 'p-' + Math.random().toString(36).substr(2, 9),
          created_at: new Date().toISOString()
        };
        products.push(newProduct);
        setLocalStorageItem('coffee_pos_products', products);
        return newProduct;
      }
    }
  },

  // Customers functions
  customers: {
    async getAll(): Promise<Customer[]> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('customers')
          .select('*')
          .order('name', { ascending: true });
        if (error) throw error;
        return data as Customer[];
      } else {
        return getLocalStorageItem<Customer[]>('coffee_pos_customers');
      }
    },

    async getByPhone(phone: string): Promise<Customer | null> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('customers')
          .select('*')
          .eq('phone', phone)
          .maybeSingle();
        if (error) throw error;
        return data as Customer | null;
      } else {
        const customers = getLocalStorageItem<Customer[]>('coffee_pos_customers');
        return customers.find(c => c.phone === phone) || null;
      }
    },

    async create(customer: Omit<Customer, 'id' | 'created_at'>): Promise<Customer> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('customers')
          .insert(customer)
          .select()
          .single();
        if (error) throw error;
        return data as Customer;
      } else {
        const customers = getLocalStorageItem<Customer[]>('coffee_pos_customers');
        // Check duplicate phone
        if (customers.some(c => c.phone === customer.phone)) {
          throw new Error('Customer with this phone number already exists.');
        }
        const newCustomer: Customer = {
          ...customer,
          id: 'c-' + Math.random().toString(36).substr(2, 9),
          created_at: new Date().toISOString()
        };
        customers.push(newCustomer);
        setLocalStorageItem('coffee_pos_customers', customers);
        return newCustomer;
      }
    },

    async updatePoints(id: string, newPoints: number): Promise<Customer> {
      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase
          .from('customers')
          .update({ points: newPoints })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return data as Customer;
      } else {
        const customers = getLocalStorageItem<Customer[]>('coffee_pos_customers');
        const index = customers.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Customer not found');
        customers[index].points = newPoints;
        setLocalStorageItem('coffee_pos_customers', customers);
        return customers[index];
      }
    }
  },

  // Orders functions
  orders: {
    async getAll(): Promise<Order[]> {
      if (isSupabaseConfigured() && supabase) {
        // Fetch orders and join with customer names
        const { data, error } = await supabase
          .from('orders')
          .select(`
            id,
            customer_id,
            total_amount,
            points_earned,
            points_redeemed,
            items,
            created_at,
            customers (name)
          `)
          .order('created_at', { ascending: false });
        if (error) throw error;
        return (data || []).map((o: any) => ({
          id: o.id,
          customer_id: o.customer_id,
          customer_name: o.customers?.name || null,
          total_amount: Number(o.total_amount),
          points_earned: o.points_earned,
          points_redeemed: o.points_redeemed,
          items: o.items as OrderItem[],
          created_at: o.created_at
        })) as Order[];
      } else {
        return getLocalStorageItem<Order[]>('coffee_pos_orders');
      }
    },

    async create(order: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
      if (isSupabaseConfigured() && supabase) {
        // Supabase schema table columns match fields
        const { data, error } = await supabase
          .from('orders')
          .insert({
            customer_id: order.customer_id,
            total_amount: order.total_amount,
            points_earned: order.points_earned,
            points_redeemed: order.points_redeemed,
            items: order.items
          })
          .select()
          .single();
        if (error) throw error;

        // If a customer was linked, update their points
        if (order.customer_id) {
          // Get current customer points
          const { data: customerData, error: custError } = await supabase
            .from('customers')
            .select('points')
            .eq('id', order.customer_id)
            .single();

          if (!custError && customerData) {
            const updatedPoints = customerData.points + order.points_earned - order.points_redeemed;
            await supabase
              .from('customers')
              .update({ points: Math.max(0, updatedPoints) })
              .eq('id', order.customer_id);
          }
        }

        // Return order with customer_name filled in
        let customer_name = null;
        if (order.customer_id) {
          const { data: c } = await supabase.from('customers').select('name').eq('id', order.customer_id).single();
          customer_name = c?.name || null;
        }

        return {
          id: data.id,
          customer_id: data.customer_id,
          customer_name,
          total_amount: Number(data.total_amount),
          points_earned: data.points_earned,
          points_redeemed: data.points_redeemed,
          items: data.items as OrderItem[],
          created_at: data.created_at
        };
      } else {
        const orders = getLocalStorageItem<Order[]>('coffee_pos_orders');
        const customers = getLocalStorageItem<Customer[]>('coffee_pos_customers');

        let customerName = null;
        if (order.customer_id) {
          const customerIndex = customers.findIndex(c => c.id === order.customer_id);
          if (customerIndex !== -1) {
            customerName = customers[customerIndex].name;
            const finalPoints = customers[customerIndex].points + order.points_earned - order.points_redeemed;
            customers[customerIndex].points = Math.max(0, finalPoints);
            setLocalStorageItem('coffee_pos_customers', customers);
          }
        }

        const newOrder: Order = {
          ...order,
          id: 'o-' + Math.random().toString(36).substr(2, 9),
          customer_name: customerName,
          created_at: new Date().toISOString()
        };
        orders.unshift(newOrder); // Add to beginning
        setLocalStorageItem('coffee_pos_orders', orders);
        return newOrder;
      }
    }
  }
};
