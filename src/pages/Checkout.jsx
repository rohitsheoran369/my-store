import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { initiatePayment } from '../utils/razorpay';
import { addOrder } from '../firebase/services';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !form.city || !form.state || !form.pincode) {
      toast.error('Please fill all fields');
      return;
    }
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setProcessing(true);

    const fullAddress = `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`;

    initiatePayment({
      amount: total,
      name: form.name,
      email: user.email,
      phone: form.phone,
      orderId: `XFH${Date.now()}`,
      onSuccess: async (payment) => {
        try {
          await addOrder({
            orderId: `XFH${Date.now()}`,
            userId: user.uid,
            userName: form.name,
            userEmail: user.email,
            products: cart.map((item) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
            })),
            totalAmount: total,
            address: fullAddress,
            phone: form.phone,
            paymentStatus: 'Paid',
            paymentDetails: payment,
          });
          clearCart();
          toast.success('Order placed successfully!');
          navigate('/orders');
        } catch (error) {
          toast.error('Failed to save order. Please contact support.');
        }
        setProcessing(false);
      },
      onFailure: (error) => {
        toast.error(error);
        setProcessing(false);
      },
    });
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-semibold text-brown-700 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-soft">
              <h3 className="text-lg font-medium text-brown-700 mb-4">Shipping Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-brown-500 mb-1">Full Name</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
                <div>
                  <label className="block text-sm text-brown-500 mb-1">Phone</label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-brown-500 mb-1">Address</label>
                  <input type="text" name="address" value={form.address} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
                <div>
                  <label className="block text-sm text-brown-500 mb-1">City</label>
                  <input type="text" name="city" value={form.city} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
                <div>
                  <label className="block text-sm text-brown-500 mb-1">State</label>
                  <input type="text" name="state" value={form.state} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
                <div>
                  <label className="block text-sm text-brown-500 mb-1">Pincode</label>
                  <input type="text" name="pincode" value={form.pincode} onChange={handleChange} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
                </div>
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              type="submit"
              disabled={processing}
              className="w-full py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : `Pay ₹${total.toLocaleString('en-IN')} with Razorpay`}
            </motion.button>
          </form>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
              <h3 className="text-lg font-medium text-brown-700 mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image || 'https://via.placeholder.com/60x60/F5EFE6/8B7355?text=XFH'} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-brown-700 truncate">{item.name}</p>
                      <p className="text-xs text-brown-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm text-brown-700 font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-beige-200 pt-3 flex justify-between">
                <span className="text-brown-700 font-medium">Total</span>
                <span className="text-brown-700 font-semibold">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
