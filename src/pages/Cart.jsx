import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <svg className="w-16 h-16 mx-auto text-beige-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="text-2xl font-medium text-brown-700 mb-2">Your cart is empty</h2>
          <p className="text-brown-400 mb-6">Add some products to get started</p>
          <Link to="/products" className="inline-block px-8 py-3 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all">
            Shop Now
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-semibold text-brown-700 mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 md:p-6 shadow-soft flex gap-4 md:gap-6"
              >
                <Link to={`/product/${item.id}`} className="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 bg-beige-100 rounded-xl overflow-hidden">
                  <img src={item.image || 'https://via.placeholder.com/200x200/F5EFE6/8B7355?text=XFH'} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <Link to={`/product/${item.id}`} className="text-brown-700 font-medium hover:text-brown-500 transition-colors">
                      {item.name}
                    </Link>
                    {item.category && <p className="text-brown-400 text-sm">{item.category}</p>}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-beige-200 rounded-full">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-brown-500 hover:text-brown-700 transition-colors">-</button>
                      <span className="px-3 py-1 text-brown-700 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-brown-500 hover:text-brown-700 transition-colors">+</button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-brown-700 font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      <button onClick={() => removeFromCart(item.id)} className="text-brown-300 hover:text-red-400 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
              <h3 className="text-lg font-medium text-brown-700 mb-4">Order Summary</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-brown-400">Subtotal</span>
                  <span className="text-brown-700">₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-brown-400">Shipping</span>
                  <span className="text-brown-700">Free</span>
                </div>
                <div className="border-t border-beige-200 pt-3 flex justify-between">
                  <span className="text-brown-700 font-medium">Total</span>
                  <span className="text-brown-700 font-semibold text-lg">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
