import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Home, Package, Loader2, AlertCircle, Plus, Edit2, Trash2 } from 'lucide-react';
import * as api from '../api';
import { Item, Category } from '../types';
import Modal from '../components/Modal';

type ItemStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

const statusConfig: Record<ItemStatus, { label: string; className: string }> = {
  'in-stock': { label: 'In Stock', className: 'bg-green-500/20 text-green-400 border-green-500/30' },
  'low-stock': { label: 'Low Stock', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  'out-of-stock': { label: 'Out of Stock', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

export default function CategoryItems() {
  const { invId, catId } = useParams<{ invId: string; catId: string }>();
  const [items, setItems] = useState<Item[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [minStock, setMinStock] = useState(0);
  const [price, setPrice] = useState(0.0);
  const [cost, setCost] = useState(0.0);
  const [supplier, setSupplier] = useState('');
  const [unit, setUnit] = useState('pieces');
  const [status, setStatus] = useState<ItemStatus>('in-stock');

  useEffect(() => {
    if (!invId || !catId) return;
    fetchData();
  }, [invId, catId]);

  const fetchData = async () => {
    if (!invId || !catId) return;
    try {
      setIsLoading(true);
      setError(null);
      const [itemsData, categoriesData] = await Promise.all([
        api.getItems({ cat_id: catId }),
        api.getCategories(invId),
      ]);
      setItems(itemsData);
      const currentCategory = categoriesData.find(c => c.id === catId);
      setCategory(currentCategory || null);
    } catch (err) {
      setError((err as any).detail || 'Failed to load items');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setName('');
    setSku('');
    setQuantity(0);
    setMinStock(0);
    setPrice(0.0);
    setCost(0.0);
    setSupplier('');
    setUnit('pieces');
    setStatus('in-stock');
    setError(null);
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (item: Item) => {
    setSelectedItem(item);
    setName(item.name);
    setSku(item.sku);
    setQuantity(item.quantity);
    setMinStock(item.min_stock);
    setPrice(item.price);
    setCost(item.cost);
    setSupplier(item.supplier || '');
    setUnit(item.unit);
    setStatus(item.status as ItemStatus);
    setError(null);
    setIsEditOpen(true);
  };

  const handleOpenDelete = (item: Item) => {
    setSelectedItem(item);
    setError(null);
    setIsDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catId || !name.trim() || !sku.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.createItem({
        name,
        sku,
        category_id: catId,
        quantity,
        min_stock: minStock,
        price,
        cost,
        supplier: supplier || undefined,
        unit,
        status,
      } as any);
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to create item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catId || !selectedItem || !name.trim() || !sku.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.updateItem(selectedItem.id, {
        name,
        sku,
        category_id: catId,
        quantity,
        min_stock: minStock,
        price,
        cost,
        supplier: supplier || undefined,
        unit,
        status,
      } as any);
      setIsEditOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to update item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await api.deleteItem(selectedItem.id);
      setIsDeleteOpen(false);
      fetchData();
    } catch (err) {
      setError((err as any).detail || 'Failed to delete item');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="text-slate-400">Loading items...</p>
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
        <Link to={`/inventories/${invId}`} className="hover:text-white transition-colors">
          Back to Categories
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-white">{category?.name || 'Category'}</span>
      </nav>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">{category?.name || 'Items'}</h2>
          <p className="text-slate-400 mt-1">{items.length} items in this category</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors duration-200"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Item
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400">No items found in this category.</p>
        </div>
      ) : (
        /* Items Table */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Qty / Min
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Cost
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Supplier
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="text-center px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider w-24">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {items.map((item) => {
                  const config = statusConfig[item.status as ItemStatus] ?? statusConfig['in-stock'];
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <Package className="w-5 h-5 text-slate-400" />
                          </div>
                          <div className="text-sm font-medium text-white">
                            {item.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400 font-mono">
                          {item.sku}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <span className="text-white">{item.quantity}</span>
                          <span className="text-slate-500 mx-1">/</span>
                          <span className="text-slate-400">{item.min_stock}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-white font-medium">
                          ${item.price.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400">
                          ${item.cost.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400">
                          {item.supplier || '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400">
                          {item.unit}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.className}`}>
                          {config.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400">
                          {item.last_updated
                            ? new Date(item.last_updated).toLocaleDateString()
                            : '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center items-center space-x-2">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-indigo-650 transition-all"
                            title="Edit Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(item)}
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/20 transition-all"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Item">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Item Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. MacBook Pro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TECH-MBP-001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Min Stock Limit <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                value={minStock}
                onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Selling Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                min={0}
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0.0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Cost Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                min={0}
                value={cost}
                onChange={(e) => setCost(parseFloat(e.target.value) || 0.0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">Supplier</label>
              <input
                type="text"
                placeholder="e.g. Apple Inc."
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Unit <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. pieces, kg"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">
              Stock Status <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ItemStatus)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
            >
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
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
              Create Item
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Item">
        <form onSubmit={handleEdit} className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Item Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. MacBook Pro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-655 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TECH-MBP-001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-655 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Min Stock Limit <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                value={minStock}
                onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Selling Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                min={0}
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0.0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Cost Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                min={0}
                value={cost}
                onChange={(e) => setCost(parseFloat(e.target.value) || 0.0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">Supplier</label>
              <input
                type="text"
                placeholder="e.g. Apple Inc."
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-655 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Unit <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. pieces, kg"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-655 focus:outline-none focus:ring-2 focus:ring-indigo-650"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1.5">
              Stock Status <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ItemStatus)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-650"
            >
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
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
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Delete Item">
        <div className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <p className="text-slate-300 leading-relaxed">
            Are you sure you want to delete <span className="font-bold text-white">"{selectedItem?.name}"</span>? 
            This will permanently remove this item from your inventory. This action cannot be undone.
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
              Delete Item
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
