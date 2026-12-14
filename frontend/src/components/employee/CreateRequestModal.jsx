import { useEffect, useState } from 'react';
import { PackageCheck, AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { requestService } from '../../services/requestService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export function CreateRequestModal({ isOpen, onClose, supplies = [], initialSupplyId = '', onSuccess }) {
  const { toast } = useToast();
  const [supplyId, setSupplyId] = useState(initialSupplyId);
  const [quantity, setQuantity] = useState(1);
  const [priority, setPriority] = useState('Medium');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSupplyId(initialSupplyId || '');
      setQuantity(1);
      setPriority('Medium');
      setReason('');
      setError('');
    }
  }, [isOpen, initialSupplyId]);

  const selectedSupply = supplies.find((s) => s._id === supplyId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!supplyId) {
      setError('Please select an office supply item.');
      return;
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Quantity must be a whole number of at least 1.');
      return;
    }

    if (selectedSupply && parsedQty > selectedSupply.availableQuantity) {
      setError(
        `Insufficient stock. Only ${selectedSupply.availableQuantity} ${selectedSupply.unit || 'units'} available.`
      );
      return;
    }

    if (!reason.trim() || reason.trim().length < 3) {
      setError('Please provide a clear reason (at least 3 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await requestService.create({
        supplyId,
        quantity: parsedQty,
        priority,
        reason: reason.trim(),
      });
      toast.success('Supply request submitted successfully.');
      onSuccess?.(response.data);
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit supply request.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Supply Request"
      subtitle="Request office essentials from company inventory."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="supplyId" className="block text-sm font-medium text-slate-700 mb-1.5">
            Office Supply Item <span className="text-rose-500">*</span>
          </label>
          <select
            id="supplyId"
            value={supplyId}
            onChange={(e) => setSupplyId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            required
          >
            <option value="">Select an item...</option>
            {supplies.map((item) => (
              <option key={item._id} value={item._id} disabled={item.availableQuantity === 0}>
                {item.name} ({item.availableQuantity} {item.unit || 'units'} available)
              </option>
            ))}
          </select>
        </div>

        {selectedSupply && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <PackageCheck className="h-4 w-4 text-indigo-600" />
              <span>
                Category: <strong className="text-slate-900">{selectedSupply.category}</strong>
              </span>
            </div>
            <span className="font-semibold text-slate-800">
              {selectedSupply.availableQuantity} {selectedSupply.unit || 'units'} in stock
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 mb-1.5">
              Quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              max={selectedSupply ? Math.max(1, selectedSupply.availableQuantity) : 1000}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-slate-700 mb-1.5">
              Priority <span className="text-rose-500">*</span>
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="reason" className="block text-sm font-medium text-slate-700 mb-1.5">
            Reason / Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe why this supply is needed (e.g. client meeting prep, new hire onboarding)..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
            maxLength={500}
            required
          />
          <p className="mt-1 text-xs text-slate-400 text-right">{reason.length}/500</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-xs"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
