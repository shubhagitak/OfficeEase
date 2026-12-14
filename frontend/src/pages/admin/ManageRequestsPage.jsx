import { useCallback, useEffect, useState } from 'react';
import { Search, ClipboardList, CheckSquare, Eye } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { PriorityBadge, StatusBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { RequestActionModal } from '../../components/admin/RequestActionModal';
import { RequestDetailModal } from '../../components/employee/RequestDetailModal';

export function ManageRequestsPage() {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [actionRequest, setActionRequest] = useState(null);
  const [detailRequest, setDetailRequest] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      const res = await requestService.getAll({
        search: search.trim() || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined,
      });
      setRequests(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch employee requests.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRequests();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage Supply Requests</h1>
        <p className="text-sm text-slate-500 mt-1">
          Search, filter, approve, reject, add remarks, and mark approved requests as fulfilled.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee name, supply item, reason, or ID..."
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
        <LoadingSpinner label="Loading employee requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No requests match your filters"
          description="Adjust the search query, status, or priority filter to view requests."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-5 py-3.5">Employee</th>
                    <th className="px-5 py-3.5">Supply Item</th>
                    <th className="px-5 py-3.5">Qty</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Priority</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {requests.map((req) => {
                    const canReview = req.status === 'Pending' || req.status === 'Approved';
                    return (
                      <tr key={req._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                          #{req._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {req.employeeId?.name || 'Employee'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {req.employeeId?.department || req.employeeId?.email}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {req.supplyId?.name || 'Supply Item'}
                          </p>
                          <p className="text-xs text-slate-500">
                            Stock: {req.supplyId?.availableQuantity ?? 0}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-800">{req.quantity}</td>
                        <td className="px-5 py-4 text-slate-600">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4">
                          <PriorityBadge priority={req.priority} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="px-5 py-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setDetailRequest(req)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>
                          {canReview && (
                            <button
                              type="button"
                              onClick={() => setActionRequest(req)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                            >
                              <CheckSquare className="h-3.5 w-3.5" />
                              {req.status === 'Approved' ? 'Fulfill' : 'Review'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile/Tablet Cards */}
          <div className="lg:hidden space-y-3">
            {requests.map((req) => {
              const canReview = req.status === 'Pending' || req.status === 'Approved';
              return (
                <div
                  key={req._id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {req.supplyId?.name || 'Supply Item'} (x{req.quantity})
                      </p>
                      <p className="text-xs text-slate-500">
                        {req.employeeId?.name} • #{req._id.slice(-6).toUpperCase()}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                    <PriorityBadge priority={req.priority} />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDetailRequest(req)}
                      className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      View Details
                    </button>
                    {canReview && (
                      <button
                        type="button"
                        onClick={() => setActionRequest(req)}
                        className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                      >
                        {req.status === 'Approved' ? 'Mark Fulfilled' : 'Approve / Reject'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <RequestActionModal
        isOpen={Boolean(actionRequest)}
        onClose={() => setActionRequest(null)}
        request={actionRequest}
        onSuccess={loadRequests}
      />

      <RequestDetailModal
        isOpen={Boolean(detailRequest)}
        onClose={() => setDetailRequest(null)}
        request={detailRequest}
      />
    </div>
  );
}
