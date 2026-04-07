import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { subscribeToUserOrders } from '../firebase/services';

const OrdersPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }
    if (user) {
      const unsubscribe = subscribeToUserOrders(user.uid, (data) => {
        setOrders(data);
        setLoading(false);
      });
      return unsubscribe;
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-brown-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  const statusColors = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Printing: 'bg-blue-100 text-blue-700',
    Shipped: 'bg-purple-100 text-purple-700',
    Delivered: 'bg-green-100 text-green-700',
  };

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-semibold text-brown-700 mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <p className="text-brown-400 text-lg">No orders yet</p>
            <button onClick={() => navigate('/products')} className="mt-4 inline-block px-8 py-3 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all">
              Start Shopping
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-soft"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-brown-400">Order ID</p>
                    <p className="text-brown-700 font-medium">{order.orderId}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.orderStatus] || 'bg-gray-100 text-gray-700'}`}>
                      {order.orderStatus}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {order.products?.map((product, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <img src={product.image || 'https://via.placeholder.com/48x48/F5EFE6/8B7355?text=XFH'} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-brown-700 truncate">{product.name}</p>
                        <p className="text-xs text-brown-400">Qty: {product.quantity}</p>
                      </div>
                      <span className="text-sm text-brown-700">₹{(product.price * product.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-beige-200 pt-3 flex flex-col sm:flex-row justify-between gap-2 text-sm">
                  <div>
                    <p className="text-brown-400">Total Amount</p>
                    <p className="text-brown-700 font-semibold text-lg">₹{order.totalAmount?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-brown-400">Shipping To</p>
                    <p className="text-brown-600 text-xs">{order.address || 'No address provided'}</p>
                    {order.phone && <p className="text-brown-400 text-xs mt-1">Phone: {order.phone}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
