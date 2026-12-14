import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle, PackageCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { requestService } from '../../services/requestService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export function RequestActionModal({ isOpen, onClose, request, onSuccess }) {
  const { toast } = useToast();
  const [adminRemarks, setAdminRemarks] = useState('');
  const [error, setError] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState('');

  useEffect(() => {
    if (isOpen && request) {
      setAdminRemarks(request.adminRemarks || '');
      setError('');
      setSubmittingStatus('');
    }
  }, [isOpen, request]);

  if (!request) return null;

  const supply = request.supplyId;
  const employee = request.employeeId;

  const handleAction = async (nextStatus) => {
    setError('');
    setSubmittingStatus(nextStatus);
    try {
      const res = await requestService.updateStatus(request._id, {
        status: nextStatus,
        adminRemarks: adminRemarks.trim(),
      });
      toast.success(`Request marked as ${nextStatus}.`);
      onSuccess?.(res.data);
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to update request status.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmittingStatus('');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Supply Request"
      subtitle={`Request #${request._id.slice(-6).toUpperCase()}`}
    >
      <div className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">{supply?.name || 'Supply Item'}</p>
              <p className="text-xs text-slate-500">
                Requested by {employee?.name || 'Employee'} ({employee?.department || 'General'})
              </p>
            </div>
            <StatusBadge status={request.status} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-600">
            <span>
              Requested: <strong className="text-slate-900">{request.quantity} {supply?.unit || 'units'}</strong>
            </span>
            <span>•</span>
            <span>
              Available Stock: <strong className="text-slate-900">{supply?.availableQuantity ?? 0} {supply?.unit || 'units'}</strong>
            </span>
            <span>•</span>
            <PriorityBadge priority={request.priority} />
          </div>

          <p className="text-sm text-slate-700 pt-1 border-t border-slate-200/70">
            “{request.reason}”
          </p>
        </div>

        <div>
          <label htmlFor="adminRemarks" className="block text-sm font-medium text-slate-700 mb-1.5">
            Administrator Remarks
          </label>
          <textarea
            id="adminRemarks"
            rows={3}
            value={adminRemarks}
            onChange={(e) => setAdminRemarks(e.target.value)}
            placeholder="Add approval notes, pickup location, or rejection reason..."
            disabled={request.status === 'Fulfilled' || request.status === 'Rejected'}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none disabled:bg-slate-50"
            maxLength={500}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Close
          </button>

          {request.status === 'Pending' && (
            <>
              <button
                type="button"
                disabled={Boolean(submittingStatus)}
                onClick={() => handleAction('Rejected')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 transition-colors"
              >
                <XCircle className="h-4 w-4" />
                {submittingStatus === 'Rejected' ? 'Rejecting...' : 'Reject'}
              </button>
              <button
                type="button"
                disabled={Boolean(submittingStatus)}
                onClick={() => handleAction('Approved')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submittingStatus === 'Approved' ? 'Approving...' : 'Approve'}
              </button>
            </>
          )}

          {request.status === 'Approved' && (
            <>
              <button
                type="button"
                disabled={Boolean(submittingStatus)}
                onClick={() => handleAction('Rejected')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 text-sm font-semibold hover:bg-rose-50 disabled:opacity-60 transition-colors"
              >
                <XCircle className="h-4 w-4" />
                Cancel & Reject
              </button>
              <button
                type="button"
                disabled={Boolean(submittingStatus)}
                onClick={() => handleAction('Fulfilled')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                <PackageCheck className="h-4 w-4" />
                {submittingStatus === 'Fulfilled' ? 'Updating...' : 'Mark Fulfilled'}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
