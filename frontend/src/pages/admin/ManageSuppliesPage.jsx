import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  Package,
  RefreshCw,
} from 'lucide-react';
import { supplyService } from '../../services/supplyService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { SUPPLY_CATEGORIES, SupplyThumbnail } from '../../assets/SupplyVisuals';
import { StockBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { SupplyFormModal } from '../../components/admin/SupplyFormModal';

export function ManageSuppliesPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [lowStockOnly, setLowStockOnly] = useState(searchParams.get('lowStock') === 'true');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState(null);
  const [stockAdjustId, setStockAdjustId] = useState(null);

  const loadSupplies = useCallback(async () => {
    try {
      const res = await supplyService.getAll({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        lowStock: lowStockOnly ? 'true' : undefined,
      });
      setSupplies(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch supplies.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStockOnly, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSupplies();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadSupplies]);

  const toggleLowStock = () => {
    const next = !lowStockOnly;
    setLowStockOnly(next);
    if (next) {
      setSearchParams({ lowStock: 'true' });
    } else {
      setSearchParams({});
    }
  };

  const handleQuickStockAdjust = async (supply, delta) => {
    const nextQty = Math.max(0, supply.availableQuantity + delta);
    setStockAdjustId(supply._id);
    try {
      await supplyService.update(supply._id, { availableQuantity: nextQty });
      toast.success(`Updated "${supply.name}" stock to ${nextQty}.`);
      loadSupplies();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update stock.'));
    } finally {
      setStockAdjustId(null);
    }
  };

  const handleDelete = async (supply) => {
    if (!window.confirm(`Delete "${supply.name}" from inventory?`)) return;
    try {
      await supplyService.remove(supply._id);
      toast.success(`"${supply.name}" removed from inventory.`);
      loadSupplies();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to delete supply item.'));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage Office Supplies</h1>
          <p className="text-sm text-slate-500 mt-1">
            Add new items, update inventory stock levels, and monitor low-stock supplies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingSupply(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          Add Supply Item
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search supply name or description..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="All">All Categories</option>
            {SUPPLY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <button
            type="button"
            onClick={toggleLowStock}
            className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
              lowStockOnly
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Low-Stock Only
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading office supply inventory..." />
      ) : supplies.length === 0 ? (
        <EmptyState
          icon={Package}
          title={lowStockOnly ? 'No low-stock items' : 'No office supplies found'}
          description={
            lowStockOnly
              ? 'All items currently meet or exceed their stock thresholds.'
              : 'Add your first office supply item to start tracking stock.'
          }
          action={
            <button
              type="button"
              onClick={() => {
                setEditingSupply(null);
                setModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Add Supply Item
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Item</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Stock Status</th>
                  <th className="px-5 py-3.5">Quick Stock Update</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {supplies.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <SupplyThumbnail supply={item} size="sm" />
                        <div className="max-w-xs">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500 truncate">{item.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{item.category}</td>
                    <td className="px-5 py-4">
                      <StockBadge
                        available={item.availableQuantity}
                        threshold={item.lowStockThreshold}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={stockAdjustId === item._id || item.availableQuantity === 0}
                          onClick={() => handleQuickStockAdjust(item, -5)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                          title="Decrease by 5"
                        >
                          -5
                        </button>
                        <span className="min-w-[54px] text-center font-semibold text-slate-800 text-xs">
                          {stockAdjustId === item._id ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin inline" />
                          ) : (
                            `${item.availableQuantity} ${item.unit || 'units'}`
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={stockAdjustId === item._id}
                          onClick={() => handleQuickStockAdjust(item, 10)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                          title="Restock +10"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSupply(item);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <SupplyFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        supply={editingSupply}
        onSuccess={loadSupplies}
      />
    </div>
  );
}
