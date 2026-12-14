import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, ClipboardList, Eye } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { supplyService } from '../../services/supplyService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { PriorityBadge, StatusBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { CreateRequestModal } from '../../components/employee/CreateRequestModal';
import { RequestDetailModal } from '../../components/employee/RequestDetailModal';
import { SupplyThumbnail } from '../../assets/SupplyVisuals';

export function MyRequestsPage() {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [reqRes, supRes] = await Promise.all([
        requestService.getMyRequests({
          search: search.trim() || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
          priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        }),
        supplyService.getAll(),
      ]);
      setRequests(reqRes.data || []);
      setSupplies(supRes.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch your requests.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Supply Requests</h1>
          <p className="text-sm text-slate-500 mt-1">
            View the full status history and administrator remarks for all your requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          New Request
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, reason, or request ID..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Fulfilled">Fulfilled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No matching requests found"
          description="Try adjusting your search filters or create a new supply request."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Create Request
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Request ID</th>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Qty</th>
                    <th className="px-5 py-3.5">Request Date</th>
                    <th className="px-5 py-3.5">Priority</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Admin Remarks</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {requests.map((req) => (
                    <tr key={req._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                        #{req._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <SupplyThumbnail supply={req.supplyId} size="sm" />
                          <div>
                            <p className="font-medium text-slate-900">
                              {req.supplyId?.name || 'Supply Item'}
                            </p>
                            <p className="text-xs text-slate-500">{req.supplyId?.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {req.quantity} {req.supplyId?.unit || 'units'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={req.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600 max-w-[220px] truncate">
                        {req.adminRemarks || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(req)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {requests.map((req) => (
              <div
                key={req._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <SupplyThumbnail supply={req.supplyId} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {req.supplyId?.name || 'Supply Item'}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">
                        #{req._id.slice(-6).toUpperCase()} • {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Qty: <strong className="text-slate-900">{req.quantity}</strong>
                  </span>
                  <PriorityBadge priority={req.priority} />
                </div>

                {req.adminRemarks && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
                    <strong>Remarks:</strong> {req.adminRemarks}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="w-full py-2 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  View Full Details
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <CreateRequestModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        supplies={supplies}
        onSuccess={loadData}
      />

      <RequestDetailModal
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        request={selectedRequest}
      />
    </div>
  );
}
