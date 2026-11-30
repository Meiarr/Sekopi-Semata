import React, { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, QrCode, X } from 'lucide-react';
import type { PaymentMethod, PosSettings } from '../types/pos';
import { formatRupiah } from '../utils/format';

interface PaymentModalProps {
  totalAmount: number;
  settings: PosSettings;
  onClose: () => void;
  onConfirm: (method: PaymentMethod, amountPaid: number) => void;
}

function buildQrisMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isEdge = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isEdge || isCore;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 24) % 2 === 0;
    }
  }

  return grid;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  totalAmount,
  settings,
  onClose,
  onConfirm,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [cashInput, setCashInput] = useState<string>(String(totalAmount));

  const numericCash = Number(cashInput.replace(/[^0-9]/g, '')) || 0;
  const change = numericCash - totalAmount;
  const isCashValid = numericCash >= totalAmount;

  const quickAmounts = useMemo(() => {
    const candidates = [totalAmount, 20000, 50000, 100000, 150000];
    return Array.from(new Set(candidates)).filter((v) => v >= totalAmount || v === totalAmount);
  }, [totalAmount]);

  const qrisGrid = useMemo(
    () => buildQrisMatrix(`${settings.qrisNmid}-${totalAmount}`),
    [settings.qrisNmid, totalAmount],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === 'cash') {
      if (!isCashValid) return;
      onConfirm('cash', numericCash);
    } else {
      onConfirm('qris', totalAmount);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C1E16]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E6DEC8] rounded-xl overflow-hidden shadow-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6DEC8] flex items-center justify-between gap-4">
          <div>
            <h2
              id="payment-modal-title"
              className="font-display text-xl font-semibold text-[#2C1E16]"
            >
              Pembayaran Pesanan
            </h2>
            <p className="text-xs text-[#6E5D52] mt-0.5">
              Pilih metode bayar untuk menyelesaikan transaksi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog pembayaran"
            className="p-2 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Total Tagihan */}
          <div className="p-4 bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-[#6E5D52]">
              Total Tagihan
            </span>
            <span className="font-mono-num text-2xl font-bold text-[#2C1E16]">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          {/* Segmented Payment Method Switch */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3EDE4] rounded-lg">
            <button
              type="button"
              onClick={() => setMethod('cash')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                method === 'cash'
                  ? 'bg-white text-[#2C1E16] shadow-xs'
                  : 'text-[#6E5D52] hover:text-[#2C1E16]'
              }`}
            >
              <Banknote className="w-4 h-4" aria-hidden="true" />
              <span>Tunai</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('qris')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                method === 'qris'
                  ? 'bg-white text-[#2C1E16] shadow-xs'
                  : 'text-[#6E5D52] hover:text-[#2C1E16]'
              }`}
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>QRIS / Non-Tunai</span>
            </button>
          </div>

          {method === 'cash' ? (
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[#6E5D52] mb-2">
                  Nominal Cepat
                </span>
                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map((amt) => {
                    const isExact = amt === totalAmount;
                    const active = numericCash === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashInput(String(amt))}
                        className={`px-3.5 py-2 text-xs font-mono-num font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EDF3EE] border-[#4A6B53] text-[#2C1E16]'
                            : 'bg-[#FAF7F2] border-[#E6DEC8] text-[#2C1E16] hover:border-[#C8BAA2]'
                        }`}
                      >
                        {isExact ? `Uang Pas (${formatRupiah(amt)})` : formatRupiah(amt)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cash-received-input"
                  className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
                >
                  Uang Diterima (Rp)
                </label>
                <input
                  id="cash-received-input"
                  type="text"
                  inputMode="numeric"
                  value={cashInput}
                  onChange={(e) =>
                    setCashInput(e.target.value.replace(/[^0-9]/g, ''))
                  }
                  className="w-full px-4 py-3 font-mono-num text-lg font-semibold bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
                />
              </div>

              <div
                className={`p-4 rounded-lg border flex items-center justify-between gap-4 ${
                  isCashValid
                    ? 'bg-[#EDF3EE] border-[#C5D8C9] text-[#2C1E16]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                }`}
              >
                <span className="text-sm font-medium">
                  {isCashValid ? 'Kembalian' : 'Nominal Kurang'}
                </span>
                <span className="font-mono-num text-xl font-bold">
                  {isCashValid
                    ? formatRupiah(change)
                    : formatRupiah(Math.abs(change))}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-5 bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg flex flex-col items-center text-center space-y-3">
              <div className="text-xs font-semibold text-[#2C1E16] tracking-wide">
                QRIS · {settings.qrisMerchantName}
              </div>
              <div className="p-3 bg-white border border-[#E6DEC8] rounded-lg">
                <svg
                  viewBox="0 0 21 21"
                  className="w-40 h-40"
                  role="img"
                  aria-label={`Kode QRIS ${settings.qrisMerchantName}`}
                >
                  <rect width="21" height="21" fill="#FFFFFF" />
                  {qrisGrid.map((row, r) =>
                    row.map((filled, c) =>
                      filled ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width="1"
                          height="1"
                          fill="#2C1E16"
                        />
                      ) : null,
                    ),
                  )}
                </svg>
              </div>
              <div className="space-y-0.5">
                <p className="font-mono-num text-sm font-semibold text-[#2C1E16]">
                  Nominal: {formatRupiah(totalAmount)}
                </p>
                <p className="text-xs text-[#6E5D52] font-mono-num">
                  NMID: {settings.qrisNmid}
                </p>
                <p className="text-xs text-[#6E5D52]">
                  Minta pelanggan memindai QR, lalu konfirmasi setelah notifikasi masuk.
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={method === 'cash' && !isCashValid}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#4A6B53] hover:bg-[#3D5945] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {method === 'cash'
                  ? 'Selesaikan Pembayaran'
                  : 'Konfirmasi Pembayaran Lunas'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
