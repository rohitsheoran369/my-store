import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const ProductCard = ({ product, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
    whileHover={{ y: -4 }}
    className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300"
  >
    <Link to={`/product/${product.id}`} className="block">
      <div className="relative aspect-[4/5] overflow-hidden bg-beige-100">
        <img
          src={product.image || 'https://via.placeholder.com/400x500/F5EFE6/8B7355?text=XFH+Store'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.category && (
          <span className="absolute top-3 left-3 px-3 py-1 text-xs font-medium bg-white/80 backdrop-blur-sm rounded-full text-brown-600">
            {product.category}
          </span>
        )}
      </div>
      <div className="p-4 md:p-5">
        <h3 className="text-brown-700 font-medium text-sm md:text-base truncate">{product.name}</h3>
        <p className="text-brown-400 text-sm mt-1">₹{product.price?.toLocaleString('en-IN')}</p>
      </div>
    </Link>
  </motion.div>
);

export default ProductCard;
