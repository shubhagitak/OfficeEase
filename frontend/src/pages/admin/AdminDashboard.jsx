import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Users,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { StatCard } from '../../components/common/StatCard';
import { PriorityBadge, StatusBadge, StockBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { RequestActionModal } from '../../components/admin/RequestActionModal';

export function AdminDashboard() {
  const { toast } = useToast();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await adminService.getDashboard();
      setDashboard(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load admin overview.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading || !dashboard) {
    return <LoadingSpinner label="Loading administrator dashboard..." />;
  }

  const { stats, lowStockSupplies, recentActivity } = dashboard;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Administrator Console
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor employee supply requests, fulfillment throughput, and stock levels.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/requests"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
          >
            Review Requests
          </Link>
          <Link
            to="/admin/supplies"
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            Manage Supplies
          </Link>
        </div>
      </div>

      {/* 6 Required Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <StatCard
          title="Total Requests"
          value={stats.totalRequests}
          subtitle={`${stats.totalSupplies} supply items tracked`}
          icon={ClipboardList}
          accent="indigo"
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingRequests}
          subtitle="Needs administrator action"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Approved Requests"
          value={stats.approvedRequests}
          subtitle="Awaiting physical handover"
          icon={CheckCircle2}
          accent="blue"
        />
        <StatCard
          title="Fulfilled Requests"
          value={stats.fulfilledRequests}
          subtitle="Successfully delivered"
          icon={PackageCheck}
          accent="emerald"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.rejectedRequests}
          subtitle="Declined with remarks"
          icon={XCircle}
          accent="rose"
        />
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          subtitle="Active employee accounts"
          icon={Users}
          accent="slate"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Request Activity */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Request Activity</h2>
              <p className="text-xs text-slate-500">Click any pending or approved item to review</p>
            </div>
            <Link
              to="/admin/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ClipboardList}
                title="No request activity yet"
                description="Incoming employee supply requests will appear here."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivity.map((req) => (
                <div
                  key={req._id}
                  onClick={() => setSelectedRequest(req)}
                  className="px-6 py-4 hover:bg-slate-50/80 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {req.supplyId?.name || 'Supply Item'}{' '}
                      <span className="font-normal text-slate-500">
                        (x{req.quantity})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {req.employeeId?.name || 'Employee'} •{' '}
                      {req.employeeId?.department || 'General'} •{' '}
                      {new Date(req.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={req.priority} />
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Low-Stock Alerts</h2>
                <p className="text-xs text-slate-500">{stats.lowStockCount} item(s) need restock</p>
              </div>
            </div>
            <Link
              to="/admin/supplies?lowStock=true"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Restock →
            </Link>
          </div>

          {lowStockSupplies.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              All office supplies are currently well stocked.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockSupplies.map((item) => (
                <div key={item._id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.category}</p>
                  </div>
                  <StockBadge
                    available={item.availableQuantity}
                    threshold={item.lowStockThreshold}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <RequestActionModal
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        request={selectedRequest}
        onSuccess={loadDashboard}
      />
    </div>
  );
}
