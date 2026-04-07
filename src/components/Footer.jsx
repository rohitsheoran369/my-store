import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-brown-700 text-cream-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
        <div className="md:col-span-2">
          <h3 className="text-2xl font-semibold text-gradient mb-4">XFH Store</h3>
          <p className="text-beige-300 text-sm leading-relaxed max-w-sm">
            Premium quality apparel and accessories. Crafted with care, designed for those who appreciate the finer things.
          </p>
          <div className="mt-6">
            <p className="text-beige-400 text-xs uppercase tracking-wider mb-2">Founded by</p>
            <p className="text-cream-100 text-sm font-medium">Rohit Sheoran & Ayush Sharma</p>
          </div>
        </div>
        <div>
          <h4 className="text-cream-100 font-medium mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-2">
            <li><Link to="/" className="text-beige-300 hover:text-cream-200 transition-colors text-sm">Home</Link></li>
            <li><Link to="/products" className="text-beige-300 hover:text-cream-200 transition-colors text-sm">Shop</Link></li>
            <li><Link to="/orders" className="text-beige-300 hover:text-cream-200 transition-colors text-sm">My Orders</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-cream-100 font-medium mb-4 text-sm uppercase tracking-wider">Contact</h4>
          <ul className="space-y-2 text-beige-300 text-sm">
            <li>support@xfhstore.com</li>
            <li>+91 98765 43210</li>
            <li>Mumbai, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brown-600 mt-10 pt-8 text-center text-beige-400 text-xs">
        <p>&copy; {new Date().getFullYear()} XFH Store. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
