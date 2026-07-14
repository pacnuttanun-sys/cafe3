import React, { useState, useEffect } from 'react';
import { db } from '../db';
import type { Product, Customer, OrderItem } from '../db';
import { Plus, Minus, Trash2, Search, UserPlus, Award, AlertCircle, ShoppingCart, UserCheck, Receipt, DollarSign } from 'lucide-react';

interface POSProps {
  onOrderCompleted?: () => void;
}

export const POS: React.FC<POSProps> = ({ onOrderCompleted }) => {
  // Products Catalog states
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<'all' | 'coffee' | 'bakery'>('all');
  const [search, setSearch] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Cart states
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);

  // Loyalty states
  const [phoneSearch, setPhoneSearch] = useState('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [loyaltyError, setLoyaltyError] = useState<string | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);

  // Checkout states
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [cashReceived, setCashReceived] = useState<string>('');
  const [receiptOrder, setReceiptOrder] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load products
  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const data = await db.products.getAll();
      setProducts(data);
      setFilteredProducts(data);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products based on category and search query
  useEffect(() => {
    let result = products;
    if (category !== 'all') {
      result = result.filter(p => p.category === category);
    }
    if (search.trim() !== '') {
      result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    }
    setFilteredProducts(result);
  }, [category, search, products]);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        return prevCart.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCustomer(null);
    setPhoneSearch('');
    setPointsToRedeem(0);
    setCashReceived('');
    setErrorMessage(null);
  };

  // Calculations
  const coffeeSubtotal = cart
    .filter(item => item.product.category === 'coffee')
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const bakerySubtotal = cart
    .filter(item => item.product.category === 'bakery')
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const totalBeforeDiscount = coffeeSubtotal + bakerySubtotal;

  // Earning rule: 1 point for every 50 Baht spent on COFFEE items
  const pointsEarned = Math.floor(coffeeSubtotal / 50);

  // Discount calculation (1 point = 1 Baht)
  const discountAmount = Math.min(pointsToRedeem, totalBeforeDiscount);
  const finalTotal = Math.max(0, totalBeforeDiscount - discountAmount);

  // Loyalty members logic
  const handleCustomerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoyaltyError(null);
    if (!phoneSearch.trim()) return;

    try {
      const cust = await db.customers.getByPhone(phoneSearch.trim());
      if (cust) {
        setCustomer(cust);
        setPointsToRedeem(0);
      } else {
        setCustomer(null);
        setLoyaltyError('No customer found. You can register them below.');
        setIsRegistering(true);
        setNewPhone(phoneSearch.trim());
      }
    } catch (err: any) {
      setLoyaltyError(err.message || 'Error searching customer.');
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoyaltyError(null);
    if (!newName.trim() || !newPhone.trim()) {
      setLoyaltyError('Please fill in name and phone number.');
      return;
    }

    try {
      const created = await db.customers.create({
        name: newName.trim(),
        phone: newPhone.trim(),
        points: 0
      });
      setCustomer(created);
      setIsRegistering(false);
      setNewName('');
      setNewPhone('');
      setPhoneSearch(created.phone);
    } catch (err: any) {
      setLoyaltyError(err.message || 'Error registering customer.');
    }
  };

  // Handle points redemption input limit
  const handlePointsRedeemChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    if (customer) {
      const maxAllowed = Math.min(customer.points, Math.floor(totalBeforeDiscount));
      setPointsToRedeem(Math.max(0, Math.min(value, maxAllowed)));
    }
  };

  // Checkout operations
  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setCashReceived(finalTotal.toString());
    setCheckoutModal(true);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const cash = parseFloat(cashReceived) || 0;
    if (cash < finalTotal) {
      setErrorMessage(`Insufficient cash. Must be at least ฿${finalTotal.toFixed(2)}`);
      return;
    }

    const orderItems: OrderItem[] = cart.map(item => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    }));

    try {
      const order = await db.orders.create({
        customer_id: customer ? customer.id : null,
        total_amount: finalTotal,
        points_earned: pointsEarned,
        points_redeemed: pointsToRedeem,
        items: orderItems
      });

      setReceiptOrder({
        ...order,
        cashReceived: cash,
        change: cash - finalTotal,
        subtotal: totalBeforeDiscount,
        discount: discountAmount
      });

      // Clear main cart and loyalty state
      setCart([]);
      setPointsToRedeem(0);
      setCustomer(null);
      setPhoneSearch('');

      if (onOrderCompleted) {
        onOrderCompleted();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating order.');
    }
  };

  return (
    <div className="pos-container fade-in">
      {/* Left panel: Product Catalog */}
      <div className="catalog-panel">
        <div className="catalog-header">
          <div className="category-tabs">
            <button
              onClick={() => setCategory('all')}
              className={`category-tab ${category === 'all' ? 'active' : ''}`}
            >
              All
            </button>
            <button
              onClick={() => setCategory('coffee')}
              className={`category-tab ${category === 'coffee' ? 'active' : ''}`}
            >
              ☕ Coffee
            </button>
            <button
              onClick={() => setCategory('bakery')}
              className={`category-tab ${category === 'bakery' ? 'active' : ''}`}
            >
              🥐 Bakery
            </button>
          </div>

          <div className="catalog-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search products..."
              className="input-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingProducts ? (
          <div className="flex justify-center align-center" style={{ flex: 1, color: 'var(--text-muted)' }}>
            Loading products catalog...
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                No items found in this category.
              </div>
            ) : (
              filteredProducts.map(product => (
                <div
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="product-card scale-in"
                >
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="product-image" loading="lazy" />
                  ) : (
                    <div className="product-image flex justify-center align-center" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                      {product.category === 'coffee' ? '☕' : '🥐'}
                    </div>
                  )}
                  <div className="product-info">
                    <span className="product-name">{product.name}</span>
                    <div className="product-price-row">
                      <span className={`badge ${product.category === 'coffee' ? 'badge-coffee' : 'badge-bakery'}`}>
                        {product.category}
                      </span>
                      <span className="product-price">฿{product.price.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right panel: Shopping Cart & Checkout */}
      <div className="cart-panel">
        <div className="cart-header">
          <h3 className="flex align-center gap-2">
            <ShoppingCart size={18} style={{ color: 'var(--primary-color)' }} />
            Current Order
          </h3>
          {cart.length > 0 && (
            <button onClick={clearCart} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
              Clear All
            </button>
          )}
        </div>

        {/* Cart Items list */}
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <ShoppingCart size={40} style={{ strokeWidth: 1.5 }} />
              <p>Order cart is empty</p>
              <span style={{ fontSize: '0.75rem' }}>Tap products on the left to add items</span>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="cart-item fade-in">
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.product.name}</div>
                  <div className="cart-item-price">฿{(item.product.price * item.quantity).toFixed(0)}</div>
                </div>
                <div className="cart-item-actions">
                  <button onClick={() => updateQuantity(item.product.id, -1)} className="btn btn-secondary btn-icon" style={{ padding: '4px' }}>
                    <Minus size={14} />
                  </button>
                  <span className="cart-qty">{item.quantity}</span>
                  <button onClick={() => addToCart(item.product)} className="btn btn-secondary btn-icon" style={{ padding: '4px' }}>
                    <Plus size={14} />
                  </button>
                  <button onClick={() => removeFromCart(item.product.id)} className="btn btn-secondary btn-icon" style={{ padding: '4px', marginLeft: '4px', color: 'var(--danger-color)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Loyalty Accumulation Section */}
        <div className="cart-loyalty">
          {!customer && !isRegistering ? (
            <form onSubmit={handleCustomerSearch} className="flex flex-col gap-2">
              <span className="input-label">Loyalty Member (Phone)</span>
              <div className="loyalty-search-row">
                <input
                  type="tel"
                  placeholder="e.g. 0812345678"
                  className="input-field"
                  style={{ flex: 1, padding: '0.5rem' }}
                  value={phoneSearch}
                  onChange={(e) => setPhoneSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 0.75rem' }}>
                  <Search size={16} />
                </button>
              </div>
              {loyaltyError && (
                <div className="flex align-center gap-1" style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>
                  <AlertCircle size={14} />
                  <span>{loyaltyError}</span>
                </div>
              )}
            </form>
          ) : isRegistering ? (
            <form onSubmit={handleCustomerRegister} className="flex flex-col gap-2 scale-in">
              <span className="input-label" style={{ color: 'var(--primary-color)' }}>Register New Member</span>
              <input
                type="text"
                placeholder="Customer Name"
                className="input-field"
                style={{ padding: '0.4rem' }}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                className="input-field"
                style={{ padding: '0.4rem' }}
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <button type="submit" className="btn btn-accent" style={{ flex: 1, padding: '0.4rem' }}>
                  <UserPlus size={14} /> Register
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(false);
                    setLoyaltyError(null);
                  }}
                  className="btn btn-secondary"
                  style={{ padding: '0.4rem' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : customer ? (
            // Active Member Status box
            <div className="loyalty-info-box scale-in">
              <div className="flex justify-between align-center">
                <div className="flex align-center gap-2" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                  <UserCheck size={16} />
                  <span>{customer.name}</span>
                </div>
                <button
                  onClick={() => {
                    setCustomer(null);
                    setPointsToRedeem(0);
                    setPhoneSearch('');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.75rem' }}
                >
                  Remove
                </button>
              </div>
              <div className="flex justify-between align-center" style={{ marginTop: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Loyalty Points:</span>
                <span className="loyalty-points">{customer.points} PTS</span>
              </div>

              {customer.points > 0 && cart.length > 0 && (
                <div className="points-redeem-row scale-in">
                  <div className="flex flex-col">
                    <span style={{ fontWeight: 500 }}>Redeem Points</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>1 point = ฿1 (Max {Math.min(customer.points, Math.floor(totalBeforeDiscount))} pts)</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max={Math.min(customer.points, Math.floor(totalBeforeDiscount))}
                    className="input-field"
                    style={{ width: '80px', padding: '4px 8px', textAlign: 'center' }}
                    value={pointsToRedeem}
                    onChange={handlePointsRedeemChange}
                  />
                </div>
              )}

              {pointsEarned > 0 && (
                <div className="flex align-center gap-1" style={{ color: 'var(--primary-color)', fontSize: '0.75rem', marginTop: '6px', fontWeight: 500 }}>
                  <Award size={14} />
                  <span>Will earn +{pointsEarned} points (from Coffee)</span>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Receipt calculations / checkout button */}
        <div className="cart-summary">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>฿{totalBeforeDiscount.toFixed(2)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="summary-row" style={{ color: 'var(--danger-color)', fontWeight: 500 }}>
              <span>Points Redeemed (Discount):</span>
              <span>-฿{discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="summary-row total">
            <span>Total:</span>
            <span>฿{finalTotal.toFixed(2)}</span>
          </div>

          <button
            onClick={handleOpenCheckout}
            disabled={cart.length === 0}
            className="btn btn-primary checkout-btn"
            style={{ marginTop: '0.5rem' }}
          >
            Process Payment
          </button>
        </div>
      </div>

      {/* Checkout cash intake modal */}
      {checkoutModal && (
        <div className="modal-overlay">
          <div className="modal-content scale-in">
            <div className="modal-header">
              <h3 className="flex align-center gap-2">
                <DollarSign size={18} style={{ color: 'var(--primary-color)' }} />
                Cash Payment
              </h3>
              <button onClick={() => setCheckoutModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--text-muted)' }}>&times;</button>
            </div>
            <form onSubmit={handleCheckoutSubmit} className="modal-body">
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--border-radius-md)' }}>
                <div className="flex justify-between" style={{ marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>
                  <span>Total Amount Due:</span>
                  <span style={{ fontWeight: 600 }}>฿{finalTotal.toFixed(2)}</span>
                </div>
                {customer && (
                  <div className="flex justify-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Loyalty customer:</span>
                    <span>{customer.name} (Earns +{pointsEarned} pts)</span>
                  </div>
                )}
              </div>

              <div className="input-group">
                <label className="input-label">Cash Received (฿)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  className="input-field"
                  style={{ fontSize: '1.25rem', fontWeight: 600, padding: '0.75rem' }}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                />
              </div>

              {cashReceived && parseFloat(cashReceived) >= finalTotal && (
                <div className="flex justify-between align-center" style={{ color: 'var(--accent-color)', fontWeight: 600, fontSize: '1.125rem', padding: '0.25rem 0' }}>
                  <span>Change Due:</span>
                  <span>฿{(parseFloat(cashReceived) - finalTotal).toFixed(2)}</span>
                </div>
              )}

              {errorMessage && (
                <div style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 500 }}>
                  {errorMessage}
                </div>
              )}

              <div className="flex gap-2" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Confirm Checkout
                </button>
                <button type="button" onClick={() => setCheckoutModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Receipt modal */}
      {receiptOrder && (
        <div className="modal-overlay">
          <div className="modal-content scale-in" style={{ maxWidth: '380px', padding: '1.5rem', fontFamily: 'monospace' }}>
            <div className="flex justify-between align-center" style={{ borderBottom: '1px dashed var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div className="flex align-center gap-1" style={{ color: 'var(--primary-color)', fontWeight: 700 }}>
                <Receipt size={16} /> AROMA CAFE
              </div>
              <button
                onClick={() => setReceiptOrder(null)}
                className="btn btn-secondary"
                style={{ padding: '4px 8px', fontSize: '0.75rem', fontFamily: 'sans-serif' }}
              >
                Close
              </button>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              <div>Receipt ID: {receiptOrder.id.substr(0, 8).toUpperCase()}</div>
              <div>Date: {new Date(receiptOrder.created_at).toLocaleString()}</div>
              <div>Staff Cashier: Active Cashier</div>
            </div>

            <div style={{ borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', fontWeight: 'bold', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                <span>Item</span>
                <span style={{ textAlign: 'center' }}>Qty</span>
                <span style={{ textAlign: 'right' }}>Amt</span>
              </div>
              {receiptOrder.items.map((item: any) => (
                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span>{item.name}</span>
                  <span style={{ textAlign: 'center' }}>{item.quantity}</span>
                  <span style={{ textAlign: 'right' }}>฿{(item.price * item.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>

            <div style={{ borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>฿{receiptOrder.subtotal.toFixed(2)}</span>
              </div>
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between" style={{ color: 'var(--danger-color)' }}>
                  <span>Discount (Points):</span>
                  <span>-฿{receiptOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between" style={{ fontWeight: 'bold', fontSize: '1rem', marginTop: '0.25rem' }}>
                <span>Total Due:</span>
                <span>฿{receiptOrder.total_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between" style={{ marginTop: '0.25rem' }}>
                <span>Cash Paid:</span>
                <span>฿{receiptOrder.cashReceived.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Change:</span>
                <span>฿{receiptOrder.change.toFixed(2)}</span>
              </div>
            </div>

            {receiptOrder.customer_id && (
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                <div style={{ fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '0.25rem' }}>LOYALTY MEMBER UPDATES:</div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{receiptOrder.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Points Earned:</span>
                  <span>+{receiptOrder.points_earned} PTS</span>
                </div>
                <div className="flex justify-between">
                  <span>Points Redeemed:</span>
                  <span>-{receiptOrder.points_redeemed} PTS</span>
                </div>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Thank you for visiting!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
