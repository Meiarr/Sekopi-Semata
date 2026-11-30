import React, { useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import type { PosSettings, Transaction } from '../types/pos';
import { formatReceiptDateTime, formatRupiah } from '../utils/format';
import { PrintableReceipt } from './PrintableReceipt';

interface ReceiptModalProps {
  transaction: Transaction;
  settings: PosSettings;
  onClose: () => void;
  actionLabel?: string;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  settings,
  onClose,
  actionLabel = 'Selesai & Pesanan Baru',
}) => {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    const lines = [
      settings.storeName,
      settings.storeAddress,
      `No: ${transaction.receiptNumber}`,
      `Waktu: ${formatReceiptDateTime(transaction.timestamp)}`,
      `Pelanggan: ${transaction.customerName} (${transaction.orderType})`,
      '--------------------------------',
      ...transaction.items.map(
        (i) =>
          `${i.name}${i.temperature !== 'Regular' ? ` (${i.temperature})` : ''} x${i.quantity} = ${formatRupiah(i.unitPrice * i.quantity)}`,
      ),
      '--------------------------------',
      `Subtotal: ${formatRupiah(transaction.subtotal)}`,
      ...(transaction.discountAmount > 0
        ? [`Diskon (${transaction.discountPercent}%): -${formatRupiah(transaction.discountAmount)}`]
        : []),
      ...(transaction.taxAmount > 0
        ? [`Pajak PB1 (${transaction.taxPercent}%): ${formatRupiah(transaction.taxAmount)}`]
        : []),
      `TOTAL: ${formatRupiah(transaction.totalAmount)}`,
      `Metode: ${transaction.paymentMethod === 'cash' ? 'Tunai' : 'QRIS / Non-Tunai'}`,
      `Bayar: ${formatRupiah(transaction.amountPaid)}`,
      ...(transaction.paymentMethod === 'cash'
        ? [`Kembalian: ${formatRupiah(transaction.changeAmount)}`]
        : []),
      '',
      settings.receiptFooter,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted in some preview contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C1E16]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#E6DEC8] rounded-xl overflow-hidden shadow-lg flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-white border-b border-[#E6DEC8] flex items-center justify-between gap-4">
          <div>
            <h2
              id="receipt-modal-title"
              className="font-display text-lg font-semibold text-[#2C1E16]"
            >
              Pratinjau Struk
            </h2>
            <p className="text-xs text-[#4A6B53] font-medium">
              Transaksi berhasil disimpan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau struk"
            className="p-2 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Paper Preview */}
        <div className="p-5 overflow-y-auto flex-1">
          <div className="border border-[#E6DEC8] rounded-lg overflow-hidden shadow-xs">
            <PrintableReceipt transaction={transaction} settings={settings} />
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 bg-white border-t border-[#E6DEC8] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cetak Struk</span>
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded-lg transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#4A6B53]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Tersalin' : 'Salin Teks'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
