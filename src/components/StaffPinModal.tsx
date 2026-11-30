import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';

interface StaffPinModalProps {
  expectedPin: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const StaffPinModal: React.FC<StaffPinModalProps> = ({
  expectedPin,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin.trim()) {
      onSuccess();
      onClose();
    } else {
      setError('PIN pegawai tidak sesuai. Silakan coba lagi.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C1E16]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-pin-title"
    >
      <div className="w-full max-w-sm bg-white border border-[#E6DEC8] rounded-xl overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-[#E6DEC8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#4A6B53]" aria-hidden="true" />
            <h2
              id="staff-pin-title"
              className="font-display text-lg font-semibold text-[#2C1E16]"
            >
              Akses Pegawai & Kasir
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog PIN pegawai"
            className="p-1.5 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-[#6E5D52] leading-relaxed">
            Masukkan PIN pegawai untuk membuka mesin kasir, menu internal staf, pengelolaan stok, dan laporan penjualan.
          </p>

          {error && (
            <div className="p-2.5 bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="staff-pin-input"
              className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
            >
              PIN Pegawai
            </label>
            <input
              id="staff-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Masukkan 4 digit PIN"
              className="w-full px-3.5 py-2.5 font-mono-num text-base tracking-widest bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
            />
            <p className="mt-1.5 text-[11px] text-[#6E5D52]">
              PIN bawaan: <span className="font-mono-num font-semibold text-[#2C1E16]">{expectedPin}</span> (dapat diubah atau dinonaktifkan di Kelola Menu)
            </p>
          </div>

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer"
            >
              Masuk Kasir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
