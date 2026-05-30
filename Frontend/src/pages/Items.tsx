import { useState, useEffect, useMemo } from 'react';
import { Search, Package, FolderX, Loader2, AlertCircle } from 'lucide-react';
import * as api from '../api';
import { Item } from '../types';

type ItemStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

interface MappedItem extends Item {
  inventoryName: string;
  categoryName: string;
}

const statusConfig: Record<ItemStatus, { label: string; className: string }> = {
  'in-stock': { label: 'In Stock', className: 'bg-green-500/20 text-green-400 border-green-500/30' },
  'low-stock': { label: 'Low Stock', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  'out-of-stock': { label: 'Out of Stock', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

export default function Items() {
  const [items, setItems] = useState<MappedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [itemsData, inventoriesData] = await Promise.all([
        api.getItems(),
        api.getInventories(),
      ]);

      // Resolve category and inventory names by prefetching all categories
      const categoriesLookup: Record<string, { categoryName: string; inventoryName: string }> = {};
      
      await Promise.all(
        inventoriesData.map(async (inv) => {
          try {
            const cats = await api.getCategories(inv.id);
            cats.forEach((cat) => {
              categoriesLookup[cat.id] = {
                categoryName: cat.name,
                inventoryName: inv.name,
              };
            });
          } catch (err) {
            console.error(`Failed to load categories for inventory ${inv.id}`, err);
          }
        })
      );

      const mapped: MappedItem[] = itemsData.map((item) => {
        const lookup = categoriesLookup[item.category_id];
        return {
          ...item,
          inventoryName: lookup ? lookup.inventoryName : 'Unknown Inventory',
          categoryName: lookup ? lookup.categoryName : 'Unknown Category',
        };
      });

      setItems(mapped);
    } catch (err) {
      setError((err as any).detail || 'Failed to load items');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return items;

    const term = searchTerm.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term) ||
        item.inventoryName.toLowerCase().includes(term) ||
        item.categoryName.toLowerCase().includes(term)
    );
  }, [searchTerm, items]);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="text-slate-400">Loading all items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {error && (
        <div className="mb-8 flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">All Items</h2>
          <p className="text-slate-400 mt-1">{filteredItems.length} items across all inventories</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, SKU, category, or inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Items Table */}
      {filteredItems.length > 0 ? (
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
                    Inventory
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Qty / Min
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Supplier
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredItems.map((item) => {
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
                        <div className="text-sm text-slate-400">
                          {item.inventoryName}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400">
                          {item.categoryName}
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
                          {item.supplier || '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.className}`}>
                          {config.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <FolderX className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No items found</h3>
            <p className="text-slate-400 max-w-sm">
              We couldn't find any items matching "{searchTerm}". Try a different search term or check the spelling.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
