import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { subscribeToOrders, updateOrderStatus } from '../firebase/services';
import AdminLayout from './AdminLayout';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    console.log('AdminOrders: subscribing to orders...');
    try {
      const unsubscribe = subscribeToOrders((data) => {
        console.log('AdminOrders: received', data.length, 'orders', data);
        setOrders(data);
        setLoaded(true);
        setError(null);
      });
      return unsubscribe;
    } catch (err) {
      console.error('AdminOrders: subscription error', err);
      setError(err.message);
      setLoaded(true);
    }
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success(`Order status updated to ${status}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const filtered = filter ? orders.filter((o) => (o.orderStatus || 'Pending') === filter) : orders;

  const statusOptions = ['Pending', 'Printing', 'Shipped', 'Delivered'];
  const statusColors = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Printing: 'bg-blue-100 text-blue-700',
    Shipped: 'bg-purple-100 text-purple-700',
    Delivered: 'bg-green-100 text-green-700',
  };

  const getCustomerName = (order) => order.userName || order.customerName || order.name || order.userEmail || 'Unknown';
  const getCustomerEmail = (order) => order.userEmail || order.email || order.customerEmail || '';
  const getPhone = (order) => order.phone || order.customerPhone || order.contact || order.mobile || 'Not provided';
  const getAddress = (order) => {
    const addr = order.address || order.shippingAddress || order.deliveryAddress || order.fullAddress || 'Not provided';
    if (typeof addr === 'string') return addr;
    if (typeof addr === 'object') {
      return Object.entries(addr)
        .filter(([k, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
    }
    return 'Not provided';
  };
  const getTotal = (order) => {
    const val = order.totalAmount || order.total || order.amount || order.grandTotal || 0;
    return typeof val === 'number' ? val : parseFloat(val) || 0;
  };
  const getPaymentStatus = (order) => {
    if (order.paymentStatus) return order.paymentStatus;
    if (order.payment_status) return order.payment_status;
    if (order.isPaid) return 'Paid';
    return 'Unpaid';
  };
  const getProducts = (order) => order.products || order.items || order.orderItems || order.cart || [];

  if (error) {
    return (
      <AdminLayout>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <h2 className="text-red-700 font-semibold mb-2">Error Loading Orders</h2>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-brown-700">Orders</h1>
          <p className="text-sm text-brown-400 mt-1">
            {loaded ? `${orders.length} total order${orders.length !== 1 ? 's' : ''}` : 'Loading...'}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('')} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${!filter ? 'bg-brown-600 text-white' : 'bg-white text-brown-500'}`}>
            All ({orders.length})
          </button>
          {statusOptions.map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${filter === s ? 'bg-brown-600 text-white' : 'bg-white text-brown-500'}`}>
              {s} ({orders.filter((o) => (o.orderStatus || 'Pending') === s).length})
            </button>
          ))}
          <button onClick={() => setShowRaw(!showRaw)} className="px-3 py-1.5 rounded-full text-xs font-medium bg-beige-100 text-brown-500 hover:bg-beige-200 transition-all">
            {showRaw ? 'Hide' : 'Show'} Raw
          </button>
        </div>
      </div>

      {showRaw && orders.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-brown-700 rounded-2xl p-4 mb-6 overflow-auto max-h-80">
          <pre className="text-cream-200 text-xs whitespace-pre-wrap break-all">
            {JSON.stringify(orders, null, 2)}
          </pre>
        </motion.div>
      )}

      {!loaded ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-brown-400 border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-soft text-center">
          <p className="text-brown-400">No orders found</p>
          {orders.length > 0 && <p className="text-brown-300 text-sm mt-2">Try clearing the filter</p>}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order, i) => {
            const orderStatus = order.orderStatus || 'Pending';
            const paymentStatus = getPaymentStatus(order);
            const total = getTotal(order);
            const products = getProducts(order);

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl p-6 shadow-soft"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <p className="text-brown-700 font-semibold">{order.orderId || order.id || 'N/A'}</p>
                      <p className="text-xs text-brown-400">
                        {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[orderStatus] || 'bg-gray-100 text-gray-700'}`}>
                      {orderStatus}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {paymentStatus}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-brown-500">Status:</label>
                    <select
                      value={orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="px-3 py-2 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200"
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-beige-50 rounded-xl p-4">
                    <p className="text-xs text-brown-400 mb-2 uppercase tracking-wider">Customer Details</p>
                    <p className="text-sm text-brown-700 font-medium">{getCustomerName(order)}</p>
                    {getCustomerEmail(order) && <p className="text-xs text-brown-400 mt-1">{getCustomerEmail(order)}</p>}
                    <p className="text-xs text-brown-500 mt-2">Phone: <span className={getPhone(order) === 'Not provided' ? 'text-brown-300' : 'text-brown-700'}>{getPhone(order)}</span></p>
                  </div>
                  <div className="bg-beige-50 rounded-xl p-4">
                    <p className="text-xs text-brown-400 mb-2 uppercase tracking-wider">Shipping Address</p>
                    <p className={`text-sm ${getAddress(order) === 'Not provided' ? 'text-brown-300 italic' : 'text-brown-600'}`}>
                      {getAddress(order)}
                    </p>
                  </div>
                </div>

                {products.length > 0 && (
                  <div className="border-t border-beige-200 pt-3 mb-3">
                    <p className="text-xs text-brown-400 mb-2 uppercase tracking-wider">Products ({products.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {products.map((p, j) => (
                        <div key={j} className="flex items-center gap-2 bg-beige-50 rounded-lg px-3 py-2">
                          <img src={p.image || 'https://via.placeholder.com/32x32/F5EFE6/8B7355?text=XFH'} alt={p.name || 'Product'} className="w-8 h-8 rounded object-cover" onError={(e) => { e.target.src = 'https://via.placeholder.com/32x32/F5EFE6/8B7355?text=XFH'; }} />
                          <div>
                            <p className="text-xs text-brown-700 font-medium">{p.name || 'Unnamed Product'}</p>
                            <p className="text-xs text-brown-400">Qty: {p.quantity || 1} × ₹{p.price || 0}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-beige-200 pt-3">
                  <div>
                    <p className="text-xs text-brown-400">Total Amount</p>
                    <p className="text-xl font-semibold text-brown-700">₹{total.toLocaleString('en-IN')}</p>
                  </div>
                  {order.paymentDetails && (
                    <div className="text-right">
                      <p className="text-xs text-brown-400">Payment ID</p>
                      <p className="text-xs text-brown-600 font-mono">{order.paymentDetails.razorpayPaymentId || order.paymentDetails.payment_id || 'N/A'}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
