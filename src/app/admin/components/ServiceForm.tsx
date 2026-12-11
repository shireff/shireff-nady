'use client';

import React, { useState } from 'react';
import { Plus, X, Globe, Hash } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Service } from '@/types';
import { serviceService } from '@/services/services';

interface ServiceFormProps {
  initialData?: Service;
  onSuccess: (service: Service) => void;
  onCancel: () => void;
}

// Redux
import { useAppDispatch } from '@/store/hooks';
import { addService, updateService } from '@/store/slices/dataSlice';
import { addNotification } from '@/store/slices/uiSlice';

export default function ServiceForm({ initialData, onSuccess, onCancel }: ServiceFormProps) {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState<Partial<Service>>(initialData || {
    locale: 'en',
    n: '',
    title: '',
    lead: '',
    points: [],
    fit: '',
    order: 0,
    isActive: true,
  });
  const [pointInput, setPointInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddPoint = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && pointInput.trim()) {
      e.preventDefault();
      setFormData({ ...formData, points: [...(formData.points || []), pointInput.trim()] });
      setPointInput('');
    }
  };

  const removePoint = (index: number) => {
    setFormData({ ...formData, points: formData.points?.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!formData.points || formData.points.length === 0) {
      setError('Add at least one point. The public card lists them under the lead.');
      setIsSubmitting(false);
      return;
    }

    try {
      if (initialData?.id) {
        const result = await serviceService.update(initialData.id, formData);
        dispatch(updateService(result));
        dispatch(addNotification({ type: 'success', message: 'Service updated.' }));
        onSuccess(result);
      } else {
        const result = await serviceService.create(formData);
        dispatch(addService(result));
        dispatch(addNotification({ type: 'success', message: 'Service created.' }));
        onSuccess(result);
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'The service could not be saved.';
      setError(message);
      dispatch(addNotification({ type: 'error', message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Language</label>
          <div className="relative">
            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <select
              className="w-full glass-input pl-10"
              value={formData.locale || 'en'}
              onChange={e => setFormData({ ...formData, locale: e.target.value as 'en' | 'ar' })}
            >
              <option value="en">English (/services)</option>
              <option value="ar">Arabic (/services/ar)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Card Number</label>
          <div className="relative">
            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input
              type="text"
              className="w-full glass-input pl-10"
              value={formData.n || ''}
              onChange={e => setFormData({ ...formData, n: e.target.value })}
              placeholder="01"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Order</label>
          <input
            type="number"
            className="w-full glass-input"
            value={formData.order ?? 0}
            onChange={e => setFormData({ ...formData, order: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Title</label>
        <input
          type="text"
          className="w-full glass-input"
          value={formData.title || ''}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
          placeholder="Frontend review"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Lead</label>
        <textarea
          className="w-full glass-input min-h-[90px]"
          value={formData.lead || ''}
          onChange={e => setFormData({ ...formData, lead: e.target.value })}
          placeholder="One week, fixed price. A senior read of your React or Next.js app before you spend on a rebuild."
          required
        />
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Points</label>
        <div className="space-y-2">
          {(formData.points || []).map((point, index) => (
            <div key={`${point}-${index}`} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
              <span className="text-blue-400 font-black text-sm pt-0.5">+</span>
              <p className="flex-grow text-sm text-zinc-300">{point}</p>
              <button
                type="button"
                onClick={() => removePoint(index)}
                className="text-zinc-500 hover:text-red-400 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            className="w-full glass-input"
            value={pointInput}
            onChange={e => setPointInput(e.target.value)}
            onKeyDown={handleAddPoint}
            placeholder="Type a point and press Enter"
          />
          <Button
            type="button"
            onClick={() => {
              if (pointInput.trim()) {
                setFormData({ ...formData, points: [...(formData.points || []), pointInput.trim()] });
                setPointInput('');
              }
            }}
            className="gap-2 px-6"
          >
            <Plus size={16} /> ADD
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Good fit if</label>
        <textarea
          className="w-full glass-input min-h-[70px]"
          value={formData.fit || ''}
          onChange={e => setFormData({ ...formData, fit: e.target.value })}
          placeholder="Your app is slow, tangled, or hard to extend, and nobody can say where the time goes."
          required
        />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.isActive ?? true}
          onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
          className="w-4 h-4 accent-blue-500"
        />
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Show on the public site</span>
      </label>

      {error && (
        <p className="text-xs font-bold uppercase tracking-widest text-red-400">{error}</p>
      )}

      <div className="flex justify-end gap-4 pt-4 border-t border-white/5">
        <Button type="button" variant="ghost" onClick={onCancel}>CANCEL</Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData?.id ? 'SAVE SERVICE' : 'CREATE SERVICE'}
        </Button>
      </div>
    </form>
  );
}
