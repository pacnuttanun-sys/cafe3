import React, { useState, useEffect } from 'react';
import { db } from '../db';
import type { Order, Customer, Product } from '../db';
import { DollarSign, ShoppingBag, Coffee, Cake, Users, TrendingUp, Search, Plus } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'orders' | 'customers'>('analytics');
  const [loading, setLoading] = useState(true);

  // Customer registration state
  const [showRegModal, setShowRegModal] = useState(false);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regError, setRegError] = useState<string | null>(null);

  // Search filter states
  const [custSearch, setCustSearch] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const fetchedOrders = await db.orders.getAll();
      const fetchedCustomers = await db.customers.getAll();
      const fetchedProducts = await db.products.getAll();

      setOrders(fetchedOrders);
      setCustomers(fetchedCustomers);
      setProducts(fetchedProducts);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
  const totalOrders = orders.length;

  let coffeeRevenue = 0;
  let bakeryRevenue = 0;

  orders.forEach(order => {
    order.items.forEach(item => {
      // Find item in products list to check category
      const prod = products.find(p => p.id === item.id || p.name === item.name);
      const cat = prod?.category || (item.name.toLowerCase().includes('croissant') || item.name.toLowerCase().includes('cake') || item.name.toLowerCase().includes('cookie') || item.name.toLowerCase().includes('brownie') ? 'bakery' : 'coffee');
      
      if (cat === 'coffee') {
        coffeeRevenue += item.price * item.quantity;
      } else {
        bakeryRevenue += item.price * item.quantity;
      }
    });
  });

  // Calculate points Issued
  const totalPointsIssued = orders.reduce((sum, o) => sum + o.points_earned, 0);
  const totalPointsRedeemed = orders.reduce((sum, o) => sum + o.points_redeemed, 0);

  // Register loyalty customer from dashboard
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    if (!regName.trim() || !regPhone.trim()) {
      setRegError('All fields are required.');
      return;
    }

    try {
      await db.customers.create({
        name: regName.trim(),
        phone: regPhone.trim(),
        points: 0
      });
      setRegName('');
      setRegPhone('');
      setShowRegModal(false);
      loadData(); // reload
    } catch (err: any) {
      setRegError(err.message || 'Error registering customer.');
    }
  };

  // Filter customers list
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(custSearch.toLowerCase()) || 
    c.phone.includes(custSearch)
  );

  // Weekly sales aggregation for chart
  // Get last 7 days date strings
  const getLast7Days = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }));
    }
    return dates;
  };

  const last7DaysLabels = getLast7Days();
  const last7DaysAmounts = [0, 0, 0, 0, 0, 0, 0];

  orders.forEach(order => {
    const orderDate = new Date(order.created_at || '').toDateString();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      if (d.toDateString() === orderDate) {
        last7DaysAmounts[i] += order.total_amount;
      }
    }
  });

  // Render SVG Chart components
  const maxSales = Math.max(...last7DaysAmounts, 500); // minimum max for scaling
  // Line coordinate calculations (7 points spread over width 450, height 180)
  const chartPoints = last7DaysAmounts.map((amount, idx) => {
    const x = 40 + idx * 60;
    const y = 190 - (amount / maxSales) * 140;
    return { x, y, amount };
  });

  const polylinePointsString = chartPoints.map(p => `${p.x},${p.y}`).join(' ');
  const areaPointsString = `40,190 ${polylinePointsString} ${40 + 6 * 60},190`;

  if (loading) {
    return (
      <div className="flex justify-center align-center" style={{ minHeight: '400px', color: 'var(--text-muted)' }}>
        Loading dashboard analytics...
      </div>
    );
  }

  return (
    <div className="dashboard-container fade-in">
      <div className="flex justify-between align-center flex-wrap gap-4">
        <div>
          <h2>Store Analytics Dashboard</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Review daily sales, loyalty programs, and orders</p>
        </div>

        <div className="category-tabs">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`category-tab ${activeSubTab === 'analytics' ? 'active' : ''}`}
          >
            📊 Analytics
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`category-tab ${activeSubTab === 'orders' ? 'active' : ''}`}
          >
            📋 Order History
          </button>
          <button
            onClick={() => setActiveSubTab('customers')}
            className={`category-tab ${activeSubTab === 'customers' ? 'active' : ''}`}
          >
            👥 Loyalty Members
          </button>
        </div>
      </div>

      {activeSubTab === 'analytics' && (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="card stat-card scale-in">
              <div className="stat-icon primary">
                <DollarSign size={22} />
              </div>
              <div className="stat-info">
                <span className="stat-label">Total Revenue</span>
                <span className="stat-value">฿{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="card stat-card scale-in">
              <div className="stat-icon accent">
                <ShoppingBag size={22} />
              </div>
              <div className="stat-info">
                <span className="stat-label">Total Orders</span>
                <span className="stat-value">{totalOrders} Orders</span>
              </div>
            </div>

            <div className="card stat-card scale-in">
              <div className="stat-icon primary" style={{ backgroundColor: 'rgba(234, 179, 8, 0.15)', color: 'var(--warning-color)' }}>
                <Coffee size={22} />
              </div>
              <div className="stat-info">
                <span className="stat-label">Coffee Sales</span>
                <span className="stat-value">฿{coffeeRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>

            <div className="card stat-card scale-in">
              <div className="stat-icon accent" style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent-color)' }}>
                <Cake size={22} />
              </div>
              <div className="stat-info">
                <span className="stat-label">Bakery Sales</span>
                <span className="stat-value">฿{bakeryRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>

            <div className="card stat-card scale-in">
              <div className="stat-icon primary" style={{ backgroundColor: 'rgba(124, 45, 18, 0.1)', color: 'var(--primary-color)' }}>
                <Users size={22} />
              </div>
              <div className="stat-info">
                <span className="stat-label">Loyalty Members</span>
                <span className="stat-value">{customers.length} Members</span>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="dashboard-charts">
            {/* Sales Chart (SVG Line Chart) */}
            <div className="card scale-in">
              <div className="chart-header">
                <h4 className="flex align-center gap-2">
                  <TrendingUp size={18} style={{ color: 'var(--primary-color)' }} />
                  Weekly Revenue Trend
                </h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 7 Days</span>
              </div>
              
              <svg viewBox="0 0 450 230" className="chart-svg">
                {/* Horizontal grid lines */}
                <line x1="40" y1="50" x2="400" y2="50" className="chart-grid-line" />
                <line x1="40" y1="120" x2="400" y2="120" className="chart-grid-line" />
                <line x1="40" y1="190" x2="400" y2="190" className="chart-axis-line" />

                {/* Y Axis helper labels */}
                <text x="35" y="54" className="chart-text" textAnchor="end">฿{(maxSales).toFixed(0)}</text>
                <text x="35" y="124" className="chart-text" textAnchor="end">฿{(maxSales / 2).toFixed(0)}</text>
                <text x="35" y="194" className="chart-text" textAnchor="end">฿0</text>

                {/* Chart Area Gradient Fill */}
                <polygon points={areaPointsString} className="chart-line-area" />

                {/* Line Path */}
                <polyline points={polylinePointsString} className="chart-line" />

                {/* Circle Markers & Text */}
                {chartPoints.map((pt, idx) => (
                  <g key={idx}>
                    <circle cx={pt.x} cy={pt.y} r="5" className="chart-point" />
                    <text x={pt.x} y={pt.y - 10} className="chart-text" textAnchor="middle" style={{ fontSize: '8px', fontWeight: 600, fill: 'var(--text-primary)' }}>
                      {pt.amount > 0 ? `฿${pt.amount.toFixed(0)}` : ''}
                    </text>
                    <text x={pt.x} y="210" className="chart-text" textAnchor="middle">
                      {last7DaysLabels[idx]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Category breakdown & loyalty metrics */}
            <div className="card scale-in flex flex-col justify-between">
              <div>
                <h4 style={{ marginBottom: '1.25rem' }}>Sales Split & Points</h4>
                
                {/* Visual bars */}
                <div className="flex flex-col gap-4">
                  <div>
                    <div className="flex justify-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                      <span className="flex align-center gap-1">☕ Coffee Sales</span>
                      <span style={{ fontWeight: 600 }}>฿{coffeeRevenue.toFixed(0)} ({totalRevenue > 0 ? Math.round((coffeeRevenue / totalRevenue) * 100) : 0}%)</span>
                    </div>
                    <div style={{ height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${totalRevenue > 0 ? (coffeeRevenue / totalRevenue) * 100 : 0}%`, backgroundColor: 'var(--primary-color)' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                      <span className="flex align-center gap-1">🥐 Bakery Sales</span>
                      <span style={{ fontWeight: 600 }}>฿{bakeryRevenue.toFixed(0)} ({totalRevenue > 0 ? Math.round((bakeryRevenue / totalRevenue) * 100) : 0}%)</span>
                    </div>
                    <div style={{ height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${totalRevenue > 0 ? (bakeryRevenue / totalRevenue) * 100 : 0}%`, backgroundColor: 'var(--accent-color)' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '1rem', marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>POINTS ISSUED</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>+{totalPointsIssued}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>POINTS REDEEMED</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--danger-color)' }}>-{totalPointsRedeemed}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Mini Recent Orders list */}
          <div className="card scale-in">
            <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
              <h4>Recent POS Sales Transactions</h4>
              <button onClick={() => setActiveSubTab('orders')} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                View All
              </button>
            </div>
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Receipt ID</th>
                    <th>Date & Time</th>
                    <th>Customer Name</th>
                    <th>Items Purchased</th>
                    <th>Points (Earned / Redeemed)</th>
                    <th>Total Bill</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>{order.id.substr(0, 8).toUpperCase()}</td>
                      <td>{new Date(order.created_at || '').toLocaleString()}</td>
                      <td>{order.customer_name || <span style={{ color: 'var(--text-muted)' }}>Guest Checkout</span>}</td>
                      <td>
                        {order.items.map(item => `${item.name} (x${item.quantity})`).join(', ')}
                      </td>
                      <td>
                        {order.customer_id ? (
                          <span style={{ color: 'var(--accent-color)', fontWeight: 500 }}>
                            +{order.points_earned} / -{order.points_redeemed}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>-</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>฿{order.total_amount.toFixed(2)}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No orders recorded yet. Complete sales in the POS view first.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeSubTab === 'orders' && (
        <div className="card scale-in">
          <h3 style={{ marginBottom: '1.25rem' }}>Full Sales Transactions History</h3>
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Receipt ID</th>
                  <th>Date & Time</th>
                  <th>Customer Name</th>
                  <th>Items Purchased</th>
                  <th>Points Earned</th>
                  <th>Points Redeemed</th>
                  <th>Total Bill</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 600 }}>{order.id.substr(0, 8).toUpperCase()}</td>
                    <td>{new Date(order.created_at || '').toLocaleString()}</td>
                    <td>{order.customer_name || <span style={{ color: 'var(--text-muted)' }}>Guest Checkout</span>}</td>
                    <td>
                      {order.items.map(item => `${item.name} (x${item.quantity})`).join(', ')}
                    </td>
                    <td style={{ color: 'var(--accent-color)', fontWeight: 500 }}>
                      {order.customer_id ? `+${order.points_earned}` : '-'}
                    </td>
                    <td style={{ color: 'var(--danger-color)', fontWeight: 500 }}>
                      {order.customer_id ? `-${order.points_redeemed}` : '-'}
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>฿{order.total_amount.toFixed(2)}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No orders recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'customers' && (
        <div className="card scale-in">
          <div className="flex justify-between align-center flex-wrap gap-4" style={{ marginBottom: '1.25rem' }}>
            <h3>Customer Loyalty Database</h3>
            
            <div className="flex gap-2">
              <div className="catalog-search" style={{ width: '220px' }}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search members..."
                  className="input-field"
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                />
              </div>

              <button onClick={() => setShowRegModal(true)} className="btn btn-primary flex align-center gap-1">
                <Plus size={16} /> Add Member
              </button>
            </div>
          </div>

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Phone Number</th>
                  <th>Available Points</th>
                  <th>Join Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>{c.phone}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-color)', fontSize: '1rem' }}>
                      {c.points} PTS
                    </td>
                    <td>{new Date(c.created_at || '').toLocaleDateString()}</td>
                  </tr>
                ))}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No loyalty members matched your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mini Registration modal inside dashboard */}
          {showRegModal && (
            <div className="modal-overlay">
              <div className="modal-content scale-in">
                <div className="modal-header">
                  <h3>Add Loyalty Member</h3>
                  <button onClick={() => setShowRegModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--text-muted)' }}>&times;</button>
                </div>
                <form onSubmit={handleRegisterSubmit} className="modal-body">
                  <div className="input-group">
                    <label className="input-label">Full Name</label>
                    <input
                      type="text"
                      className="input-field"
                      required
                      placeholder="e.g. John Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input
                      type="tel"
                      className="input-field"
                      required
                      placeholder="e.g. 0812345678"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                    />
                  </div>

                  {regError && (
                    <div style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 500 }}>
                      {regError}
                    </div>
                  )}

                  <div className="flex gap-2" style={{ marginTop: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                      Register Member
                    </button>
                    <button type="button" onClick={() => setShowRegModal(false)} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
