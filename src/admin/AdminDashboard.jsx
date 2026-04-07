import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { subscribeToProducts, subscribeToOrders } from '../firebase/services';
import AdminLayout from './AdminLayout';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    const unsub1 = subscribeToProducts(setProducts);
    const unsub2 = subscribeToOrders(setOrders);
    return () => { unsub1(); unsub2(); };
  }, []);

  const getRevenue = (o) => o.totalAmount || o.total || o.amount || o.grandTotal || 0;
  const getCustomerName = (o) => o.userName || o.customerName || o.name || o.userEmail || 'Unknown';
  const getOrderStatus = (o) => o.orderStatus || 'Pending';
  const getProducts = (o) => o.products || o.items || o.orderItems || o.cart || [];

  const totalRevenue = orders.reduce((sum, o) => sum + getRevenue(o), 0);
  const pendingOrders = orders.filter((o) => getOrderStatus(o) === 'Pending').length;
  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: 'Total Products', value: products.length, icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Orders', value: orders.length, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-green-50 text-green-600' },
    { label: 'Pending Orders', value: pendingOrders, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-yellow-50 text-yellow-600' },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-semibold text-brown-700">Dashboard</h1>
          {orders.length > 0 && (
            <button onClick={() => setShowRaw(!showRaw)} className="px-4 py-2 border border-beige-200 text-brown-500 rounded-full text-sm font-medium hover:bg-beige-50 transition-all">
              {showRaw ? 'Hide' : 'Show'} Raw
            </button>
          )}
        </div>

        {showRaw && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-brown-700 rounded-2xl p-4 mb-6 overflow-auto max-h-80">
            <pre className="text-cream-200 text-xs whitespace-pre-wrap break-all">
              {JSON.stringify(orders, null, 2)}
            </pre>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-6 shadow-soft"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-semibold text-brown-700">{stat.value}</p>
              <p className="text-sm text-brown-400 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-soft">
          <h3 className="text-lg font-medium text-brown-700 mb-4">Recent Orders</h3>
          {recentOrders.length === 0 ? (
            <p className="text-brown-400 text-sm">No orders yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-brown-400 border-b border-beige-200">
                    <th className="text-left py-3 px-2 font-medium">Order ID</th>
                    <th className="text-left py-3 px-2 font-medium">Customer</th>
                    <th className="text-left py-3 px-2 font-medium hidden md:table-cell">Products</th>
                    <th className="text-left py-3 px-2 font-medium">Total</th>
                    <th className="text-left py-3 px-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-beige-100">
                      <td className="py-3 px-2 text-brown-700 font-medium">{order.orderId || order.id || 'N/A'}</td>
                      <td className="py-3 px-2 text-brown-500">{getCustomerName(order)}</td>
                      <td className="py-3 px-2 text-brown-500 hidden md:table-cell">{getProducts(order).length} items</td>
                      <td className="py-3 px-2 text-brown-700 font-medium">₹{getRevenue(order).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getOrderStatus(order) === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                          getOrderStatus(order) === 'Printing' ? 'bg-blue-100 text-blue-700' :
                          getOrderStatus(order) === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {getOrderStatus(order)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export default AdminDashboard;
