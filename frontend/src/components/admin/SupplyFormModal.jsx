import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { SUPPLY_CATEGORIES } from '../../assets/SupplyVisuals';
import { supplyService } from '../../services/supplyService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export function SupplyFormModal({ isOpen, onClose, supply = null, onSuccess }) {
  const { toast } = useToast();
  const isEditing = Boolean(supply);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: SUPPLY_CATEGORIES[0],
    availableQuantity: 20,
    lowStockThreshold: 10,
    unit: 'units',
    image: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (supply) {
        setForm({
          name: supply.name || '',
          description: supply.description || '',
          category: supply.category || SUPPLY_CATEGORIES[0],
          availableQuantity: supply.availableQuantity ?? 0,
          lowStockThreshold: supply.lowStockThreshold ?? 10,
          unit: supply.unit || 'units',
          image: supply.image || '',
        });
      } else {
        setForm({
          name: '',
          description: '',
          category: SUPPLY_CATEGORIES[0],
          availableQuantity: 20,
          lowStockThreshold: 10,
          unit: 'units',
          image: '',
        });
      }
      setError('');
    }
  }, [isOpen, supply]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Supply name must be at least 2 characters.');
      return;
    }

    if (!form.description.trim() || form.description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    const qty = Number(form.availableQuantity);
    const threshold = Number(form.lowStockThreshold);

    if (!Number.isInteger(qty) || qty < 0) {
      setError('Available quantity must be a whole number of 0 or greater.');
      return;
    }

    if (!Number.isInteger(threshold) || threshold < 0) {
      setError('Low stock threshold must be a whole number of 0 or greater.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        availableQuantity: qty,
        lowStockThreshold: threshold,
        unit: form.unit.trim() || 'units',
        image: form.image.trim(),
      };

      const res = isEditing
        ? await supplyService.update(supply._id, payload)
        : await supplyService.create(payload);

      toast.success(isEditing ? 'Supply item updated.' : 'Supply item added to inventory.');
      onSuccess?.(res.data);
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to save supply item.');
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
      title={isEditing ? 'Edit Supply Item' : 'Add New Office Supply'}
      subtitle={isEditing ? 'Update item details and inventory levels.' : 'Add an essential item to the company catalog.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Item Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., Pilot G2 Gel Pens (Box of 12)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            >
              {SUPPLY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Unit Label</label>
            <input
              type="text"
              value={form.unit}
              onChange={(e) => handleChange('unit', e.target.value)}
              placeholder="e.g., boxes, reams, units"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Available Stock <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={form.availableQuantity}
              onChange={(e) => handleChange('availableQuantity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Low-Stock Alert Threshold
            </label>
            <input
              type="number"
              min={0}
              value={form.lowStockThreshold}
              onChange={(e) => handleChange('lowStockThreshold', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Brief specification or usage notes..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Image URL <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="url"
            value={form.image}
            onChange={(e) => handleChange('image', e.target.value)}
            placeholder="https://example.com/supply-image.png"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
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
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Supply Item'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
