import { Modal } from '../common/Modal';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { SupplyThumbnail } from '../../assets/SupplyVisuals';

export function RequestDetailModal({ isOpen, onClose, request }) {
  if (!request) return null;

  const supply = request.supplyId;
  const employee = request.employeeId;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Supply Request Details"
      subtitle={`Request ID: #${request._id.slice(-6).toUpperCase()}`}
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <SupplyThumbnail supply={supply} size="md" />
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-slate-900 truncate">
              {supply?.name || 'Supply Item'}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">{supply?.category || 'Office Supply'}</p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-3 rounded-xl border border-slate-200/70">
            <p className="text-xs text-slate-500">Quantity Requested</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {request.quantity} {supply?.unit || 'units'}
            </p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/70">
            <p className="text-xs text-slate-500">Priority Level</p>
            <div className="mt-1">
              <PriorityBadge priority={request.priority} />
            </div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/70">
            <p className="text-xs text-slate-500">Submitted On</p>
            <p className="font-medium text-slate-900 mt-0.5">
              {new Date(request.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/70">
            <p className="text-xs text-slate-500">Last Updated</p>
            <p className="font-medium text-slate-900 mt-0.5">
              {new Date(request.updatedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {employee && typeof employee === 'object' && (
          <div className="p-3.5 rounded-xl border border-slate-200/70 text-sm">
            <p className="text-xs text-slate-500">Requested By</p>
            <p className="font-medium text-slate-900 mt-0.5">
              {employee.name}{' '}
              <span className="text-slate-500 font-normal">({employee.email})</span>
            </p>
          </div>
        )}

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1.5">
            Reason / Description
          </p>
          <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 leading-relaxed">
            {request.reason}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1.5">
            Administrator Remarks
          </p>
          <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 leading-relaxed">
            {request.adminRemarks ? request.adminRemarks : 'No remarks added yet.'}
          </p>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
