import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Tags, Package, Home, FolderOpen, Loader2, AlertCircle, Plus, Edit2, Trash2 } from 'lucide-react';
import * as api from '../api';
import { Category, Inventory } from '../types';
import Modal from '../components/Modal';

export default function Categories() {
  const { invId } = useParams<{ invId: string }>();
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!invId) return;
    fetchData();
  }, [invId]);

  const fetchData = async () => {
    if (!invId) return;
    try {
      setIsLoading(true);
      setError(null);
      const [invData, catData] = await Promise.all([
        api.getInventory(invId),
        api.getCategories(invId),
      ]);
      setInventory(invData);
      setCategories(catData);
    } catch (err) {
      setError((err as any).detail || 'Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setName('');
    setDescription('');
    setError(null);
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (cat: Category, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to category details
    setSelectedCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setError(null);
    setIsEditOpen(true);
  };

  const handleOpenDelete = (cat: Category, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to category details
    setSelectedCategory(cat);
    setError(null);
    setIsDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invId || !name.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.createCategory(invId, name, description);
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to create category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invId || !selectedCategory || !name.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.updateCategory(invId, selectedCategory.id, name, description);
      setIsEditOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to update category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!invId || !selectedCategory) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.deleteCategory(invId, selectedCategory.id);
      setIsDeleteOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to delete category');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="text-slate-400">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {error && !isCreateOpen && !isEditOpen && !isDeleteOpen && (
        <div className="mb-8 flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-slate-400 mb-6">
        <Link to="/" className="flex items-center hover:text-white transition-colors">
          <Home className="w-4 h-4" />
        </Link>
        <ChevronRight className="w-4 h-4" />
        <Link to="/inventories" className="hover:text-white transition-colors">
          Inventories
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-white">{inventory?.name || 'Inventory'}</span>
      </nav>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">{inventory?.name || 'Categories'}</h2>
          <p className="text-slate-400 mt-1">Select a category to view items</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors duration-200"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400">No categories found in this inventory.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/inventories/${invId}/${category.id}`}
              className="group bg-slate-900 border border-slate-800 rounded-xl p-6 hover:shadow-lg hover:shadow-slate-900/50 hover:border-slate-700 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-lg bg-indigo-500/10">
                    <Tags className="w-6 h-6 text-indigo-400" />
                  </div>
                  {/* Action Buttons */}
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => handleOpenEdit(category, e)}
                      className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-indigo-600 transition-all"
                      title="Edit Category"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleOpenDelete(category, e)}
                      className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/20 transition-all"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-2">{category.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{category.description || 'No description provided.'}</p>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
                <div className="flex items-center space-x-1 text-sm text-slate-400">
                  <Package className="w-4 h-4" />
                  <span>{category.item_count} items</span>
                </div>
                <div className="flex items-center space-x-1 text-xs text-slate-500">
                  <FolderOpen className="w-4 h-4" />
                  <span>Created {new Date(category.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Category">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Laptops, Office Chairs"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-transparent transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">Description</label>
            <textarea
              placeholder="Brief description of the category..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-transparent transition-all resize-none"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-indigo-650 hover:bg-indigo-750 text-white font-semibold rounded-lg flex items-center transition-colors disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Category">
        <form onSubmit={handleEdit} className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Laptops, Office Chairs"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-transparent transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">Description</label>
            <textarea
              placeholder="Brief description of the category..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-transparent transition-all resize-none"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-indigo-650 hover:bg-indigo-750 text-white font-semibold rounded-lg flex items-center transition-colors disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Delete Category">
        <div className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <p className="text-slate-300 leading-relaxed">
            Are you sure you want to delete <span className="font-bold text-white">"{selectedCategory?.name}"</span>? 
            This will permanently remove this category and all items belonging to it. This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isSubmitting}
              className="px-4 py-2 bg-red-650 hover:bg-red-750 text-white font-semibold rounded-lg flex items-center transition-colors disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete Category
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
