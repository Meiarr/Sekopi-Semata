import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { MenuItem, TemperatureOption } from '../types/pos';
import { formatRupiah } from '../utils/format';

interface VariantModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (
    item: MenuItem,
    temperature: TemperatureOption,
    note: string,
  ) => void;
}

const QUICK_NOTES = [
  'Normal Sugar',
  'Less Sugar',
  'Less Ice',
  'Extra Shot',
  'Tanpa Gula',
];

export const VariantModal: React.FC<VariantModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const [temperature, setTemperature] = useState<TemperatureOption>(
    item.supportsTemp ? item.defaultTemp : item.defaultTemp,
  );
  const [note, setNote] = useState('');

  const handleToggleQuickNote = (preset: string) => {
    setNote((prev) => {
      const tokens = prev
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.includes(preset)) {
        return tokens.filter((t) => t !== preset).join(', ');
      }
      return [...tokens, preset].join(', ');
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(item, temperature, note);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C1E16]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E6DEC8] rounded-xl overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-[#E6DEC8] flex items-start justify-between gap-4">
          <div>
            <h2
              id="variant-modal-title"
              className="font-display text-lg font-semibold text-[#2C1E16]"
            >
              {item.name}
            </h2>
            <p className="mt-0.5 font-mono-num text-sm text-[#4A6B53] font-medium">
              {formatRupiah(item.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan varian"
            className="p-2 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {item.supportsTemp && (
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-2">
                Penyajian
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F3EDE4] rounded-lg">
                {(['Ice', 'Hot'] as TemperatureOption[]).map((opt) => {
                  const active = temperature === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTemperature(opt)}
                      className={`py-2.5 px-4 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#2C1E16] shadow-xs'
                          : 'text-[#6E5D52] hover:text-[#2C1E16]'
                      }`}
                    >
                      {opt === 'Ice' ? 'Dingin (Ice)' : 'Panas (Hot)'}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="variant-note-input"
              className="block text-xs font-semibold text-[#6E5D52] mb-2"
            >
              Catatan Pesanan (Opsional)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {QUICK_NOTES.map((preset) => {
                const selected = note
                  .split(',')
                  .map((t) => t.trim())
                  .includes(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleToggleQuickNote(preset)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EDF3EE] border-[#4A6B53] text-[#2C1E16]'
                        : 'bg-[#FAF7F2] border-[#E6DEC8] text-[#6E5D52] hover:text-[#2C1E16]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="variant-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: sedikit es, susu oat..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer"
            >
              Tambah ke Tiket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
