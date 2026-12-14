import { useCallback, useEffect, useState } from 'react';
import { Search, Package, Plus } from 'lucide-react';
import { supplyService } from '../../services/supplyService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { SUPPLY_CATEGORIES, SupplyThumbnail } from '../../assets/SupplyVisuals';
import { StockBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { CreateRequestModal } from '../../components/employee/CreateRequestModal';

export function CatalogPage() {
  const { toast } = useToast();
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedSupplyId, setSelectedSupplyId] = useState('');

  const loadSupplies = useCallback(async () => {
    try {
      const res = await supplyService.getAll({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
      });
      setSupplies(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load supply catalog.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSupplies();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadSupplies]);

  const handleRequestItem = (id) => {
    setSelectedSupplyId(id);
    setCreateOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Office Supply Catalog</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse available workplace stationery and submit a request directly.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pens, notebooks, paper, toner..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>
        <div className="md:col-span-5">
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
      </div>

      {loading ? (
        <LoadingSpinner label="Loading supply catalog..." />
      ) : supplies.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No matching office supplies"
          description="Try clearing your search term or selecting a different category."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {supplies.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <SupplyThumbnail supply={item} size="md" />
                  <StockBadge
                    available={item.availableQuantity}
                    threshold={item.lowStockThreshold}
                  />
                </div>
                <p className="mt-4 text-xs font-medium text-indigo-600">{item.category}</p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">{item.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{item.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Stock:{' '}
                  <strong className="text-slate-900">
                    {item.availableQuantity} {item.unit || 'units'}
                  </strong>
                </span>
                <button
                  type="button"
                  disabled={item.availableQuantity === 0}
                  onClick={() => handleRequestItem(item._id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {item.availableQuantity === 0 ? 'Out of Stock' : 'Request Item'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateRequestModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        supplies={supplies}
        initialSupplyId={selectedSupplyId}
        onSuccess={loadSupplies}
      />
    </div>
  );
}
