import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Package,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { requestService } from '../../services/requestService';
import { supplyService } from '../../services/supplyService';
import { extractErrorMessage } from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge, StockBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { CreateRequestModal } from '../../components/employee/CreateRequestModal';
import { RequestDetailModal } from '../../components/employee/RequestDetailModal';
import { SupplyThumbnail } from '../../assets/SupplyVisuals';

export function EmployeeDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, fulfilled: 0 });
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [preselectedSupplyId, setPreselectedSupplyId] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [reqRes, supRes] = await Promise.all([
        requestService.getMyRequests(),
        supplyService.getAll(),
      ]);
      setRequests(reqRes.data || []);
      setStats(
        reqRes.stats || { total: 0, pending: 0, approved: 0, rejected: 0, fulfilled: 0 }
      );
      setSupplies(supRes.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const openCreateModal = (supplyId = '') => {
    setPreselectedSupplyId(supplyId);
    setCreateOpen(true);
  };

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  const recentRequests = requests.slice(0, 5);
  const availableSupplies = supplies.filter((s) => s.availableQuantity > 0).slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Employee Dashboard
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your active stationery requests and request office supplies in seconds.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs shrink-0"
        >
          <Plus className="h-4.5 w-4.5" />
          New Supply Request
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Requests"
          value={stats.total}
          subtitle={`${stats.fulfilled} fulfilled to date`}
          icon={ClipboardList}
          accent="indigo"
        />
        <StatCard
          title="Pending Requests"
          value={stats.pending}
          subtitle="Awaiting admin review"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Approved Requests"
          value={stats.approved}
          subtitle="Ready for fulfillment"
          icon={CheckCircle2}
          accent="blue"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.rejected}
          subtitle="Review admin remarks"
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Requests */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Requests</h2>
              <p className="text-xs text-slate-500">Your latest 5 supply requests</p>
            </div>
            <Link
              to="/dashboard/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ClipboardList}
                title="No requests yet"
                description="Submit your first office supply request using the button above."
                action={
                  <button
                    type="button"
                    onClick={() => openCreateModal('')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                  >
                    Create Request
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentRequests.map((req) => (
                <button
                  key={req._id}
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="w-full text-left px-6 py-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SupplyThumbnail supply={req.supplyId} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {req.supplyId?.name || 'Supply Item'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        #{req._id.slice(-6).toUpperCase()} • Qty: {req.quantity} •{' '}
                        {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={req.priority} />
                    <StatusBadge status={req.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Request Supplies */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Quick Request Items</h2>
              <p className="text-xs text-slate-500">In-stock essentials ready to order</p>
            </div>
            <Link
              to="/dashboard/catalog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Full catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {availableSupplies.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Package}
                title="No supplies available"
                description="Ask an administrator to add items to inventory."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {availableSupplies.map((supply) => (
                <div
                  key={supply._id}
                  className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SupplyThumbnail supply={supply} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{supply.name}</p>
                      <div className="mt-1">
                        <StockBadge
                          available={supply.availableQuantity}
                          threshold={supply.lowStockThreshold}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCreateModal(supply._id)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors shrink-0"
                  >
                    Request
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateRequestModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        supplies={supplies}
        initialSupplyId={preselectedSupplyId}
        onSuccess={fetchDashboardData}
      />

      <RequestDetailModal
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        request={selectedRequest}
      />
    </div>
  );
}
