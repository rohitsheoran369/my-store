import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { subscribeToProducts, addProduct, updateProduct, deleteProduct, uploadImage } from '../firebase/services';
import AdminLayout from './AdminLayout';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', category: '', description: '', image: '' });
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((data) => {
      setProducts(data);
    });
    return unsubscribe;
  }, []);

  const resetForm = () => {
    setForm({ name: '', price: '', category: '', description: '', image: '' });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name || '',
      price: product.price || '',
      category: product.category || '',
      description: product.description || '',
      image: product.image || '',
    });
    setShowForm(true);
  };

  const handleImageUpload = async (file) => {
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setForm({ ...form, image: url });
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Image upload failed: ' + error.message);
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      toast.error('Name and price are required');
      return;
    }
    setLoading(true);
    try {
      const data = {
        name: form.name,
        price: parseFloat(form.price),
        category: form.category,
        description: form.description,
        image: form.image,
      };
      if (editing) {
        await updateProduct(editing.id, data);
        toast.success('Product updated');
      } else {
        await addProduct(data);
        toast.success('Product added');
      }
      resetForm();
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error.message || 'Failed to save product');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-brown-700">Products</h1>
          <p className="text-sm text-brown-400 mt-1">{products.length} product{products.length !== 1 ? 's' : ''} loaded</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowRaw(!showRaw)} className="px-4 py-2.5 border border-beige-200 text-brown-500 rounded-full text-sm font-medium hover:bg-beige-50 transition-all">
            {showRaw ? 'Hide' : 'Show'} Raw
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-5 py-2.5 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium"
          >
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        </div>
      </div>

      {showRaw && products.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-brown-700 rounded-2xl p-4 mb-6 overflow-auto max-h-64">
          <pre className="text-cream-200 text-xs whitespace-pre-wrap break-all">
            {JSON.stringify(products, null, 2)}
          </pre>
        </motion.div>
      )}

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-soft mb-8">
          <h3 className="text-lg font-medium text-brown-700 mb-4">{editing ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-brown-500 mb-1">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" placeholder="Product name" />
            </div>
            <div>
              <label className="block text-sm text-brown-500 mb-1">Price (₹) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" placeholder="999" />
            </div>
            <div>
              <label className="block text-sm text-brown-500 mb-1">Category</label>
              <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="T-shirt, Hoodie, etc." className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
            </div>
            <div>
              <label className="block text-sm text-brown-500 mb-1">Image</label>
              <div className="flex gap-2">
                <input type="file" accept="image/*" onChange={(e) => { if (e.target.files[0]) handleImageUpload(e.target.files[0]); }} className="flex-1 px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" disabled={uploading} />
              </div>
              {uploading && <p className="text-xs text-brown-400 mt-1">Uploading to ImgBB...</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-brown-500 mb-1">Or paste image URL</label>
              <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://example.com/image.jpg" className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-brown-500 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200 resize-none" placeholder="Product description..." />
            </div>
            {form.image && (
              <div className="sm:col-span-2">
                <label className="block text-sm text-brown-500 mb-1">Preview</label>
                <img src={form.image} alt="Preview" className="w-24 h-24 object-cover rounded-xl border border-beige-200" onError={(e) => { e.target.style.display = 'none'; }} />
              </div>
            )}
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={loading} className="px-6 py-3 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all disabled:opacity-50">
                {loading ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={resetForm} className="px-6 py-3 border border-beige-200 text-brown-500 rounded-full text-sm font-medium hover:bg-beige-50 transition-all">
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-beige-50 text-brown-400">
                <th className="text-left py-3 px-4 font-medium">Product</th>
                <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Category</th>
                <th className="text-left py-3 px-4 font-medium">Price</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-beige-100 hover:bg-beige-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={product.image || 'https://via.placeholder.com/48x48/F5EFE6/8B7355?text=XFH'} alt={product.name} className="w-10 h-10 rounded-lg object-cover" onError={(e) => { e.target.src = 'https://via.placeholder.com/48x48/F5EFE6/8B7355?text=XFH'; }} />
                      <span className="text-brown-700 font-medium">{product.name || 'Unnamed'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-brown-500 hidden sm:table-cell">{product.category || '-'}</td>
                  <td className="py-3 px-4 text-brown-700 font-medium">₹{product.price ? product.price.toLocaleString('en-IN') : '0'}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(product)} className="p-2 text-brown-400 hover:text-brown-600 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-brown-400 hover:text-red-500 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-brown-400">No products yet. Add your first product!</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
