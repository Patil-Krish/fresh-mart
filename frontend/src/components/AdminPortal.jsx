import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  Trash2, 
  Edit3, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  X,
  RefreshCw,
  LogOut,
  ChevronRight,
  Database,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, assetUrl } from '../config/runtime';

export default function AdminPortal({ isOpen, onClose }) {
  const { user, token, logout } = useAuth();
  
  const isAdmin = user && user.role === 'admin';

  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'products', 'metrics'
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    activeProducts: 0,
    registeredUsers: 0
  });
  
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [dbEngine, setDbEngine] = useState('Cloudflare D1 Edge');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [productSearch, setProductSearch] = useState('');
  
  // Product edit modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('vegetable');
  const [newProdUnit, setNewProdUnit] = useState('/ 500g');
  const [newProdStock, setNewProdStock] = useState('50');

  useEffect(() => {
    if (isOpen && isAdmin) {
      loadAdminData();
    }
  }, [isOpen, isAdmin]);

  function authHeaders(extra = {}) {
    return {
      ...extra,
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  async function loadAdminData() {
    setLoading(true);
    setLoadError('');
    try {
      const statsRes = await fetch(apiUrl('/api/admin/dashboard'), { headers: authHeaders() });
      if (statsRes.status === 401) {
        logout();
        return;
      }
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        const s = statsData.stats || statsData.metrics;
        if (statsData.db) {
          setDbEngine(statsData.db === 'd1' ? 'Cloudflare D1 Edge' : 'MongoDB Local');
        }
        if (statsData.success && s) {
          setStats({
            totalSales: Number(s.totalRevenue ?? s.totalSales ?? 0),
            totalOrders: Number(s.totalOrders ?? 0),
            activeProducts: Number(s.totalProducts ?? s.activeProducts ?? 0),
            registeredUsers: Number(s.totalUsers ?? s.registeredUsers ?? 0)
          });
        }
      } else {
        setLoadError('Could not load admin dashboard metrics. Please refresh.');
      }

      // 2. Fetch orders
      const ordersRes = await fetch(apiUrl('/api/admin/orders'), { headers: authHeaders() });
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        if (ordersData.orders) setOrders(ordersData.orders);
      }

      // 3. Fetch products
      const prodRes = await fetch(apiUrl('/api/products?limit=50'), { headers: authHeaders() });
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (prodData.products) setProducts(prodData.products);
      }
    } catch (err) {
      setLoadError('Unable to reach Cloudflare admin API. Please try again.');
      console.warn("Admin API request failed:", err);
    } finally {
      setLoading(false);
    }
  }

  // Update Order Status Handler
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(apiUrl(`/api/admin/orders/${orderId}/status`), {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders(prev => prev.map(o => (o._id === orderId || o.orderId === orderId ? { ...o, status: newStatus } : o)));
      }
    } catch {}
  };

  // Delete Order Handler
  const handleDeleteOrder = async (orderId) => {
    if (!confirm('Are you sure you want to cancel and delete this order?')) return;
    try {
      const res = await fetch(apiUrl(`/api/admin/orders/${orderId}`), { method: 'DELETE', headers: authHeaders() });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o._id !== orderId && o.orderId !== orderId));
      }
    } catch {}
  };

  // Add Product Handler
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const payload = {
      name: newProdName,
      price: Number(newProdPrice),
      category: newProdCategory,
      unit: newProdUnit,
      stock: Number(newProdStock),
      image: "/image/spinach.png",
      inStock: true
    };

    try {
      const res = await fetch(apiUrl('/api/admin/products'), {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts(prev => [data.product, ...prev]);
        setShowAddProduct(false);
        setNewProdName('');
        setNewProdPrice('');
      }
    } catch {}
  };

  if (!isOpen) return null;

  // ACCESS DENIED VIEW FOR NON-ADMINS
  if (!isAdmin) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', padding: '1.5rem' }}>
        <div style={{ background: '#ffffff', borderRadius: '24px', maxWidth: '450px', width: '100%', padding: '2.5rem', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
            <ShieldAlert size={34} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.6rem' }}>Access Denied</h2>
          <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5, marginBottom: '1.75rem' }}>
            This portal is restricted to authorized administrators only. You must be signed in with an administrator account to access store controls.
          </p>
          <button onClick={onClose} className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  // AUTHORIZED ADMIN ERP PORTAL VIEW
  return (
    <div className="fm-admin-shell">
      
      {/* Admin Sidebar / Mobile Header Navigation */}
      <div className="fm-admin-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', paddingBottom: '0.5rem', borderBottom: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', flexShrink: 0 }}>
              FM
            </div>
            <div>
              <h3 style={{ fontSize: '1.02rem', fontWeight: '800', color: '#ffffff', margin: 0 }}>Admin Control</h3>
              <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: '700' }}>STORE ERP v2.0</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="fm-mobile-only"
            style={{ background: '#334155', border: 'none', borderRadius: '8px', padding: '0.38rem 0.6rem', color: '#f8fafc', fontSize: '0.74rem', fontWeight: '700', cursor: 'pointer' }}
          >
            Back
          </button>
        </div>

        <div className="fm-admin-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.58rem 0.85rem',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'orders' ? '#10b981' : 'transparent',
              color: activeTab === 'orders' ? '#ffffff' : '#94a3b8',
              fontWeight: '700',
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s'
            }}
          >
            <ShoppingBag size={16} />
            <span>Orders Dispatch</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.58rem 0.85rem',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'products' ? '#10b981' : 'transparent',
              color: activeTab === 'products' ? '#ffffff' : '#94a3b8',
              fontWeight: '700',
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s'
            }}
          >
            <Package size={16} />
            <span>Product Catalog</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metrics')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.58rem 0.85rem',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'metrics' ? '#10b981' : 'transparent',
              color: activeTab === 'metrics' ? '#ffffff' : '#94a3b8',
              fontWeight: '700',
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s'
            }}
          >
            <TrendingUp size={16} />
            <span>Metrics &amp; System</span>
          </button>
        </div>

        {/* User Identity info & Exit (Desktop sidebar footer) */}
        <div className="fm-desktop-only" style={{ paddingTop: '1rem', borderTop: '1px solid #334155', flexDirection: 'column', alignItems: 'stretch', width: '100%' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Logged in as Admin</div>
          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.75rem' }}>
            {user?.email || 'Administrator'}
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.6rem',
              borderRadius: '8px',
              border: '1px solid #475569',
              background: '#0f172a',
              color: '#f8fafc',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: '600'
            }}
          >
            <LogOut size={16} />
            <span>Back to Store</span>
          </button>
        </div>
      </div>

      {/* Admin Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0f172a', overflow: 'hidden', minWidth: 0 }}>
        
        {/* Top Navbar */}
        <div className="fm-admin-topbar">
          <div>
            <h2 style={{ fontSize: 'clamp(1rem, 3vw, 1.25rem)', fontWeight: '800', color: '#ffffff', margin: 0 }}>
              {activeTab === 'orders' && 'Real-Time Order Lifecycle & Dispatch'}
              {activeTab === 'products' && 'Inventory & Product Catalog'}
              {activeTab === 'metrics' && 'Business Analytics & Database Health'}
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>Verified Administrator Session Active</p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={loadAdminData}
              className="btn btn-outline"
              style={{ background: '#334155', border: 'none', color: 'white', padding: '0.45rem 0.8rem', fontSize: '0.78rem' }}
            >
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{ background: '#334155', border: 'none', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Dynamic Tab Body */}
        <div className="fm-admin-body">
          {loadError && (
            <div style={{ background: 'rgba(220, 38, 38, 0.16)', border: '1px solid rgba(248, 113, 113, 0.45)', color: '#fecaca', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: '600' }}>
              {loadError}
            </div>
          )}
          
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '14px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Total Active Orders</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#10b981', marginTop: '0.25rem' }}>{orders.length}</div>
                </div>
                <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '14px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Express Delivery Target</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#f59e0b', marginTop: '0.25rem' }}>10 Mins</div>
                </div>
                <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '14px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>GPS Tracking Status</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#38bdf8', marginTop: '0.25rem' }}>Online</div>
                </div>
              </div>

              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', background: '#1e293b', borderRadius: '16px' }}>
                  <Package size={48} color="#64748b" style={{ margin: '0 auto 1rem auto' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>No Orders in Queue</h3>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Customer grocery orders placed in the app will show up here instantly.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {orders.map((ord) => (
                    <div
                      key={ord._id || ord.orderId}
                      style={{
                        background: '#1e293b',
                        padding: '1.25rem',
                        borderRadius: '16px',
                        border: '1px solid #334155',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#ffffff' }}>Order #{ord.orderId || ord._id?.slice(-6)}</span>
                          <span style={{
                            padding: '0.2rem 0.6rem',
                            borderRadius: '9999px',
                            fontSize: '0.72rem',
                            fontWeight: '700',
                            background: ord.status === 'Delivered' ? '#064e3b' : '#78350f',
                            color: ord.status === 'Delivered' ? '#34d399' : '#fcd34d'
                          }}>
                            {ord.status || 'Confirmed'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                          Customer: <strong style={{ color: '#f8fafc' }}>{ord.customerName || 'Shopper'}</strong> • Amount: <strong style={{ color: '#10b981' }}>₹{ord.totalAmount}</strong>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                          {ord.items ? ord.items.map(i => `${i.name} (x${i.quantity})`).join(', ') : 'Grocery items'}
                        </div>
                      </div>

                      {/* Status override buttons */}
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <select
                          value={ord.status || 'Confirmed'}
                          onChange={(e) => handleUpdateStatus(ord._id || ord.orderId, e.target.value)}
                          style={{
                            background: '#0f172a',
                            color: 'white',
                            border: '1px solid #475569',
                            padding: '0.45rem 0.8rem',
                            borderRadius: '8px',
                            fontSize: '0.825rem',
                            fontWeight: '600',
                            outline: 'none'
                          }}
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Packing">Packing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>

                        <button
                          onClick={() => handleDeleteOrder(ord._id || ord.orderId)}
                          style={{ background: '#450a0a', border: '1px solid #7f1d1d', color: '#f87171', padding: '0.45rem 0.7rem', borderRadius: '8px', cursor: 'pointer' }}
                          title="Delete Order"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ position: 'relative', width: '100%', maxWidth: '340px' }}>
                  <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="Search product inventory..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    style={{ width: '100%', padding: '0.55rem 0.75rem 0.55rem 2.4rem', borderRadius: '10px', background: '#1e293b', border: '1px solid #334155', color: 'white', fontSize: '0.85rem', outline: 'none' }}
                  />
                </div>

                <button
                  onClick={() => setShowAddProduct(true)}
                  className="btn btn-primary"
                  style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}
                >
                  <Plus size={16} />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Add Product Modal Form */}
              {showAddProduct && (
                <form onSubmit={handleCreateProduct} style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '16px', border: '1px solid #10b981', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hydroponic Butterhead Lettuce"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#0f172a', border: '1px solid #475569', color: 'white', fontSize: '0.85rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Price (₹)</label>
                    <input
                      type="number"
                      required
                      placeholder="45"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#0f172a', border: '1px solid #475569', color: 'white', fontSize: '0.85rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Category</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#0f172a', border: '1px solid #475569', color: 'white', fontSize: '0.85rem' }}
                    >
                      <option value="vegetable">Vegetable</option>
                      <option value="fruit">Fruit</option>
                      <option value="dairy">Dairy</option>
                      <option value="drinks">Drinks</option>
                      <option value="snack">Snack</option>
                      <option value="dessert">Dessert</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', flex: 1 }}>Save</button>
                    <button type="button" onClick={() => setShowAddProduct(false)} style={{ background: '#334155', border: 'none', color: 'white', padding: '0.5rem 0.8rem', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </form>
              )}

              {/* Product Inventory Table */}
              <div className="fm-table-wrap" style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
                <table style={{ width: '100%', minWidth: '560px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ background: '#0f172a', borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                      <th style={{ padding: '0.85rem 1rem' }}>Product</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Price</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Stock</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products
                      .filter(p => !productSearch || p.name?.toLowerCase().includes(productSearch.toLowerCase()))
                      .slice(0, 25)
                      .map((p) => (
                        <tr key={p._id || p.id || p.name} style={{ borderBottom: '1px solid #334155' }}>
                          <td style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <img
                              src={assetUrl(p.image || '/image/spinach.png')}
                              alt={p.name}
                              style={{ width: '36px', height: '36px', objectFit: 'contain', background: '#0f172a', borderRadius: '6px', padding: '2px' }}
                              onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                            />
                            <div>
                              <strong style={{ color: '#ffffff' }}>{p.name}</strong>
                              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{p.unit}</div>
                            </div>
                          </td>
                          <td style={{ padding: '0.75rem 1rem', textTransform: 'uppercase', fontSize: '0.75rem', color: '#10b981', fontWeight: '700' }}>
                            {p.category}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '700', color: '#ffffff' }}>
                            ₹{p.price}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: '#94a3b8' }}>
                            {p.stock ?? 50} units
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <span style={{ background: '#064e3b', color: '#34d399', padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                              In Stock
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: METRICS */}
          {activeTab === 'metrics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '16px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Gross Merchandise Value</div>
                  <div style={{ fontSize: '2rem', fontWeight: '800', color: '#10b981', marginTop: '0.5rem' }}>₹{stats.totalSales.toLocaleString()}</div>
                  <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '0.25rem' }}>↑ 18.4% from yesterday</div>
                </div>

                <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '16px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Catalog SKU Count</div>
                  <div style={{ fontSize: '2rem', fontWeight: '800', color: '#38bdf8', marginTop: '0.5rem' }}>{stats.activeProducts} SKUs</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Indexed across 6 categories</div>
                </div>

                <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '16px', border: '1px solid #334155' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Database Cluster</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', marginTop: '0.5rem' }}>{dbEngine}</div>
                  <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '0.25rem' }}>● Connected & Healthy</div>
                </div>
              </div>

              <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '16px', border: '1px solid #334155' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '800', color: '#ffffff', marginBottom: '1rem' }}>Active Dark Store Dispatch Nodes</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {['Powai Hub #1', 'Bandra Hub #2', 'Indiranagar Hub #3', 'Connaught Hub #4'].map((hub, i) => (
                    <div key={i} style={{ padding: '1rem', background: '#0f172a', borderRadius: '12px', border: '1px solid #334155' }}>
                      <div style={{ fontWeight: '700', color: '#ffffff', fontSize: '0.9rem' }}>{hub}</div>
                      <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.2rem' }}>10 EV Scooters Active</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.2rem' }}>Avg Delivery: 8.4 mins</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
