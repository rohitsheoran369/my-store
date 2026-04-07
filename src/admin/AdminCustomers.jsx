import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getUsers, subscribeToOrders } from '../firebase/services';
import AdminLayout from './AdminLayout';

const AdminCustomers = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers().then((data) => {
      setUsers(data);
      setLoading(false);
    }).catch(() => setLoading(false));
    const unsub2 = subscribeToOrders(setOrders);
    return () => unsub2();
  }, []);

  const getCustomerId = (order) => order.userId || order.customerId || order.uid || order.user_id || '';
  const getCustomerName = (order) => order.userName || order.customerName || order.name || order.userEmail || 'Unknown';
  const getCustomerEmail = (order) => order.userEmail || order.email || order.customerEmail || '';
  const getOrderTotal = (order) => order.totalAmount || order.total || order.amount || order.grandTotal || 0;
  const getOrderStatus = (order) => order.orderStatus || 'Pending';

  const getUserOrders = (uid) => orders.filter((o) => getCustomerId(o) === uid);
  const getUserTotal = (uid) => getUserOrders(uid).reduce((sum, o) => sum + getOrderTotal(o), 0);

  const allCustomerIds = [...new Set(orders.map((o) => getCustomerId(o)).filter(Boolean))];
  const customersFromOrders = allCustomerIds
    .filter((id) => !users.find((u) => u.uid === id))
    .map((id) => {
      const order = orders.find((o) => getCustomerId(o) === id);
      return {
        id: `order-${id}`,
        uid: id,
        name: order ? getCustomerName(order) : 'Unknown',
        email: order ? getCustomerEmail(order) : '',
      };
    });

  const allCustomers = [...users, ...customersFromOrders];

  return (
    <AdminLayout>
      <h1 className="text-2xl md:text-3xl font-semibold text-brown-700 mb-8">Customers</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-brown-400 border-t-transparent rounded-full" />
        </div>
      ) : allCustomers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-soft text-center">
          <p className="text-brown-400">No customers yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allCustomers.map((user, i) => {
            const userOrders = getUserOrders(user.uid);
            const totalSpent = getUserTotal(user.uid);
            return (
              <motion.div
                key={user.uid || user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-soft"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-brown-100 rounded-full flex items-center justify-center">
                    <span className="text-brown-600 font-medium text-lg">
                      {(user.name || user.email || '?')[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-brown-700 font-medium">{user.name || 'No name'}</p>
                    <p className="text-xs text-brown-400">{user.email || 'No email'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-beige-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-semibold text-brown-700">{userOrders.length}</p>
                    <p className="text-xs text-brown-400">Orders</p>
                  </div>
                  <div className="bg-beige-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-semibold text-brown-700">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-brown-400">Spent</p>
                  </div>
                </div>
                {userOrders.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-beige-200">
                    <p className="text-xs text-brown-400 mb-2">Recent Orders</p>
                    {userOrders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between text-xs py-1">
                        <span className="text-brown-600">{order.orderId || order.id}</span>
                        <span className={`px-2 py-0.5 rounded-full ${
                          getOrderStatus(order) === 'Delivered' ? 'bg-green-100 text-green-700' :
                          getOrderStatus(order) === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                          getOrderStatus(order) === 'Printing' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {getOrderStatus(order)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCustomers;
