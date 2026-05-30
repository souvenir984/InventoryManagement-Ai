import { useState, useEffect } from 'react';
import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  DollarSign,
  ShoppingCart,
  FolderOpen,
  Tags,
  Loader2
} from 'lucide-react';
import * as api from '../api';
import { DashboardStats } from '../types';

const statConfig = [
  {
    key: 'total_items',
    name: 'Total Items',
    icon: Package,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    format: (val: number) => val.toString(),
  },
  {
    key: 'in_stock',
    name: 'In Stock',
    icon: TrendingUp,
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    format: (val: number) => val.toString(),
  },
  {
    key: 'low_stock',
    name: 'Low Stock',
    icon: TrendingDown,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    format: (val: number) => val.toString(),
  },
  {
    key: 'out_of_stock',
    name: 'Out of Stock',
    icon: AlertCircle,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    format: (val: number) => val.toString(),
  },
  {
    key: 'total_value',
    name: 'Total Value',
    icon: DollarSign,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
    format: (val: number) => `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  },
  {
    key: 'total_cost',
    name: 'Total Cost',
    icon: ShoppingCart,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/20',
    format: (val: number) => `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  },
  {
    key: 'inventory_count',
    name: 'Inventories',
    icon: FolderOpen,
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/10',
    borderColor: 'border-indigo-500/20',
    format: (val: number) => val.toString(),
  },
  {
    key: 'category_count',
    name: 'Categories',
    icon: Tags,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    format: (val: number) => val.toString(),
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (err) {
        setError((err as any).detail || 'Failed to load dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="text-slate-400">Loading dashboard...</p>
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

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Welcome back!</h2>
        <p className="text-slate-400 mt-1">Here's your inventory at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statConfig.map((config) => {
          const Icon = config.icon;
          const value = stats ? (stats as any)[config.key] : 0;
          return (
            <div
              key={config.name}
              className={`bg-slate-900 border ${config.borderColor} rounded-xl p-6 hover:shadow-lg hover:shadow-slate-900/50 transition-shadow duration-200`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${config.bgColor}`}>
                  <Icon className={`w-6 h-6 ${config.color}`} />
                </div>
              </div>
              <div>
                <p className="text-slate-400 text-sm">{config.name}</p>
                <p className="text-2xl font-bold text-white mt-1">{config.format(value)}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Section */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold text-white mb-4">Recent Activity</h3>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="text-center py-8 text-slate-400">
            <p>No recent activity to display</p>
          </div>
        </div>
      </div>
    </div>
  );
}
