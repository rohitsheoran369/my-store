import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { subscribeToProducts } from '../firebase/services';

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-soft animate-pulse">
    <div className="aspect-[4/5] bg-beige-200" />
    <div className="p-5">
      <div className="h-4 bg-beige-200 rounded w-3/4" />
      <div className="h-4 bg-beige-200 rounded w-1/3 mt-2" />
    </div>
  </div>
);

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((data) => {
      setProducts(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const testimonials = [
    { name: 'Aarav M.', text: 'The quality is absolutely premium. Best online shopping experience.', rating: 5 },
    { name: 'Priya S.', text: 'Love the minimalist aesthetic. Everything feels so well-crafted.', rating: 5 },
    { name: 'Rohan K.', text: 'Fast delivery and the packaging was beautiful. Highly recommend!', rating: 5 },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-cream-50 via-beige-50 to-cream-100">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cream-300 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-brown-100 rounded-full blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative text-center px-4 max-w-3xl mx-auto"
        >
          <p className="text-brown-400 text-sm md:text-base uppercase tracking-[0.3em] mb-4 font-medium">
            Premium Essentials
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold text-brown-700 leading-[0.95] tracking-tight mb-6">
            Elevate Your
            <span className="block text-gradient">Everyday Style</span>
          </h1>
          <p className="text-brown-400 text-base md:text-lg max-w-lg mx-auto mb-10 leading-relaxed">
            Curated collection of premium apparel and accessories designed for the modern individual.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="px-8 py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium hover:shadow-hover"
            >
              Shop Collection
            </Link>
            <Link
              to="/products"
              className="px-8 py-4 border border-brown-300 text-brown-600 rounded-full text-sm font-medium hover:bg-brown-100 transition-all"
            >
              Explore
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-12">
          <p className="text-brown-400 text-sm uppercase tracking-[0.2em] mb-2">Curated Selection</p>
          <h2 className="text-3xl md:text-4xl font-semibold text-brown-700">Featured Products</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.slice(0, 8).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-brown-400">No products available yet. Check back soon!</p>
          </div>
        )}
        {products.length > 8 && (
          <div className="text-center mt-12">
            <Link
              to="/products"
              className="inline-block px-8 py-3 border border-brown-300 text-brown-600 rounded-full text-sm font-medium hover:bg-brown-100 transition-all"
            >
              View All Products
            </Link>
          </div>
        )}
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="bg-beige-50 py-20 md:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-brown-400 text-sm uppercase tracking-[0.2em] mb-2">Browse By</p>
              <h2 className="text-3xl md:text-4xl font-semibold text-brown-700">Categories</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {categories.map((cat, i) => (
                <motion.div
                  key={cat}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    to={`/products?category=${cat}`}
                    className="block bg-white rounded-2xl p-6 md:p-8 text-center shadow-soft hover:shadow-hover transition-all group"
                  >
                    <h3 className="text-brown-700 font-medium text-lg group-hover:text-brown-500 transition-colors">
                      {cat}
                    </h3>
                    <p className="text-brown-400 text-sm mt-1">
                      {products.filter((p) => p.category === cat).length} items
                    </p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-12">
          <p className="text-brown-400 text-sm uppercase tracking-[0.2em] mb-2">What People Say</p>
          <h2 className="text-3xl md:text-4xl font-semibold text-brown-700">Testimonials</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 md:p-8 shadow-soft"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <svg key={j} className="w-4 h-4 text-gold-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-brown-500 text-sm leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
              <p className="text-brown-700 font-medium text-sm">{t.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brown-600 to-brown-700 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center px-4"
        >
          <h2 className="text-3xl md:text-4xl font-semibold text-cream-100 mb-4">Ready to Upgrade Your Wardrobe?</h2>
          <p className="text-beige-300 mb-8">Discover our complete collection of premium essentials.</p>
          <Link
            to="/products"
            className="inline-block px-8 py-4 bg-cream-100 text-brown-700 rounded-full text-sm font-medium hover:bg-cream-200 transition-all shadow-medium"
          >
            Start Shopping
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default HomePage;
