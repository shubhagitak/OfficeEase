const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Approved: 'bg-blue-50 text-blue-700 border-blue-200/80',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
};

const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200/80',
  High: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Fulfilled'
            ? 'bg-emerald-500'
            : status === 'Approved'
            ? 'bg-blue-500'
            : status === 'Rejected'
            ? 'bg-rose-500'
            : 'bg-amber-500'
        }`}
      />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {priority}
    </span>
  );
}

export function StockBadge({ available, threshold = 10 }) {
  if (available === 0) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
        Out of Stock
      </span>
    );
  }
  if (available <= threshold) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
        Low Stock ({available})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
      In Stock ({available})
    </span>
  );
}
