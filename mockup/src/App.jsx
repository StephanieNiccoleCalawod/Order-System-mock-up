import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";

/* ================= STATIC DATA ================= */
// This serves as the "database". 
const mockDB = {
  customers: [
    { 
      id: 1, 
      name: "Juan Dela Cruz", 
      address: "Unit 23, Condo Tower, Quezon City",
      paymentMethod: "Visa ending in 4242" 
    },
  ],
  orders: [
    {
      id: 10234,
      customerId: 1,
      items: [
        { id: 101, name: "Burger", size: "Medium", qty: 1, price: 120 },
        { id: 102, name: "Fries", size: "Large", qty: 2, price: 80 },
      ],
      status: "Preparing", // Initial Status
      total: 280,
    },
  ],
};

/* ================= COMPONENTS ================= */

const PaymentDetails = ({ customer }) => {
  return (
    <div className="card">
      <h3>Payment Information</h3>
      <div className="payment-info">
        <div className="payment-badge">
          ✓ Paid via {customer.paymentMethod}
        </div>
        <div className="detail-row">
          <span className="detail-label">Customer:</span>
          <span className="detail-value">{customer.name}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Address:</span>
          <span className="detail-value">{customer.address}</span>
        </div>
      </div>
    </div>
  );
};

/* ================= PAGES ================= */

// 1. Bag Page (Dynamic)
function BagPage({ orders, customer }) {
  const [bag, setBag] = useState(orders[0].items); 

  const subtotal = bag.reduce((total, item) => total + item.price * item.qty, 0);

  const handleQtyChange = (index, newQty) => {
    const validQty = Math.max(1, parseInt(newQty) || 1);
    const updatedBag = bag.map((item, i) => 
      i === index ? { ...item, qty: validQty } : item
    );
    setBag(updatedBag);
  };

  const handleCheckout = () => {
    if (bag.length === 0) return alert("Your bag is empty!");
    alert(`Order Placed Successfully!\n\nDelivering to: ${customer.address}`);
  };

  return (
    <div className="container">
      <h2>Customer Bag</h2>
      {bag.map((item, idx) => (
        <div className="card" key={item.id}>
          <strong>{item.name}</strong>
          <div className="row">
            <select defaultValue={item.size}>
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </select>
            <input 
              type="number" 
              min="1" 
              value={item.qty}
              onChange={(e) => handleQtyChange(idx, e.target.value)} 
            />
            <span className="price">₱{item.price * item.qty}</span>
          </div>
        </div>
      ))}
      <PaymentDetails customer={customer} />
      <div className="checkout-section">
        <h3>Subtotal: ₱{subtotal}</h3>
        <button className="checkout" onClick={handleCheckout}>Place Order</button>
      </div>
    </div>
  );
}

// 2. Order Status Page (CONNECTED to Admin)
function OrderStatusPage({ orders }) {
  const order = orders[0]; // This receives the UPDATED state
  const steps = ["Placed", "Preparing", "Ready for Pickup", "In Transit", "Delivered"];

  return (
    <div className="container">
      <h2>Order Status</h2>
      <p><strong>Order #{order.id}</strong></p>
      
      {/* Dynamic Stepper */}
      <ul>
        {steps.map((step, index) => {
          const isActive = order.status === step;
          return (
            <li key={index} className={isActive ? "active" : ""}>
              {step}
            </li>
          );
        })}
      </ul>
      
      {/* Live Feedback Text */}
      <div style={{ marginTop: "20px", textAlign: "center", color: "#64748b" }}>
        Current Status: <strong style={{ color: "#2563eb" }}>{order.status}</strong>
      </div>
    </div>
  );
}

// 3. Order History Page (STATIC / DISCONNECTED)
function OrderHistoryPage() {
  // Uses mockDB directly, ignoring the App state changes
  const staticOrders = mockDB.orders; 

  return (
    <div className="container">
      <h2>Order History</h2>
      {staticOrders.map((o) => (
        <div className="card" key={o.id}>
          <p>Order #{o.id}</p>
          <div className="row">
            <span>Status: <strong>{o.status}</strong></span>
            <span className="price">Total: ₱{o.total}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// 4. Admin Page (Updates the Global State)
function AdminOrdersPage({ orders, updateStatus }) {
  const statuses = ["Placed", "Preparing", "Ready for Pickup", "In Transit", "Delivered", "Cancelled"];

  return (
    <div className="container">
      <h2>Admin – Orders</h2>
      {orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row">
             <p><strong>Order #{o.id}</strong></p>
             <span className="price">₱{o.total}</span>
          </div>
          
          <label style={{fontSize: "0.9rem", color: "#64748b"}}>Update Customer Status:</label>
          <select 
            value={o.status} 
            onChange={(e) => updateStatus(o.id, e.target.value)}
            style={{marginTop: "8px", width: "100%"}}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

/* ================= MAIN APP ================= */

export default function App() {
  // Global State for 'Status' tab
  const [orders, setOrders] = useState(mockDB.orders);
  const customer = mockDB.customers[0];

  // Function to update status
  const handleStatusUpdate = (orderId, newStatus) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedOrders);
  };

  return (
    <Router>
      <nav className="nav">
        <Link to="/">Bag</Link>
        <Link to="/status">Status</Link>
        <Link to="/history">History</Link>
        <Link to="/admin">Admin</Link>
      </nav>

      <Routes>
        <Route path="/" element={<BagPage orders={orders} customer={customer} />} />
        
        {/* Pass state to Order Status so it updates */}
        <Route path="/status" element={<OrderStatusPage orders={orders} />} />
        
        {/* Do NOT pass state to History (it uses static mockDB) */}
        <Route path="/history" element={<OrderHistoryPage />} />
        
        {/* Admin controls the state */}
        <Route 
          path="/admin" 
          element={<AdminOrdersPage orders={orders} updateStatus={handleStatusUpdate} />} 
        />
      </Routes>
    </Router>
  );
}