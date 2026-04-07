import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProduct } from '../firebase/services';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    getProduct(id).then((data) => {
      setProduct(data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success('Added to cart');
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.error('Please login to purchase');
      navigate('/login');
      return;
    }
    addToCart(product, quantity);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 animate-pulse">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div className="aspect-[4/5] bg-beige-200 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-8 bg-beige-200 rounded w-3/4" />
              <div className="h-6 bg-beige-200 rounded w-1/3" />
              <div className="h-24 bg-beige-200 rounded" />
              <div className="h-12 bg-beige-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <p className="text-brown-400">Product not found</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pt-20 md:pt-24 pb-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="aspect-[4/5] bg-beige-100 rounded-2xl overflow-hidden"
          >
            <img
              src={product.image || 'https://via.placeholder.com/600x750/F5EFE6/8B7355?text=XFH+Store'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col justify-center"
          >
            {product.category && (
              <span className="text-brown-400 text-sm uppercase tracking-wider mb-2">{product.category}</span>
            )}
            <h1 className="text-3xl md:text-4xl font-semibold text-brown-700 mb-4">{product.name}</h1>
            <p className="text-2xl text-brown-500 font-medium mb-6">₹{product.price?.toLocaleString('en-IN')}</p>

            {product.description && (
              <p className="text-brown-400 leading-relaxed mb-8">{product.description}</p>
            )}

            <div className="flex items-center gap-4 mb-8">
              <span className="text-sm text-brown-500">Quantity</span>
              <div className="flex items-center border border-beige-200 rounded-full">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-brown-500 hover:text-brown-700 transition-colors"
                >
                  -
                </button>
                <span className="px-4 py-2 text-brown-700 font-medium min-w-[40px] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-brown-500 hover:text-brown-700 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                className="flex-1 px-6 py-4 border-2 border-brown-600 text-brown-600 rounded-full text-sm font-medium hover:bg-brown-600 hover:text-white transition-all"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 px-6 py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium"
              >
                Buy Now
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetailPage;
