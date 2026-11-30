import React, { useMemo, useState } from 'react';
import { Download, Printer, Receipt, Search, Trash2 } from 'lucide-react';
import type { PaymentMethod, Transaction } from '../types/pos';
import {
  formatReceiptDateTime,
  formatRupiah,
  isSameLocalDay,
} from '../utils/format';

interface HistoryViewProps {
  transactions: Transaction[];
  onViewReceipt: (tx: Transaction) => void;
  onClearHistory: () => void;
  onGoToCashier: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  transactions,
  onViewReceipt,
  onClearHistory,
  onGoToCashier,
}) => {
  const [dateScope, setDateScope] = useState<'today' | 'all'>('today');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>(
    'all',
  );
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const scopedTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesDate =
        dateScope === 'all' || isSameLocalDay(tx.timestamp);
      const matchesMethod =
        methodFilter === 'all' || tx.paymentMethod === methodFilter;
      const matchesQuery =
        !q ||
        tx.receiptNumber.toLowerCase().includes(q) ||
        tx.customerName.toLowerCase().includes(q);
      return matchesDate && matchesMethod && matchesQuery;
    });
  }, [transactions, dateScope, methodFilter, query]);

  const metrics = useMemo(() => {
    let totalRevenue = 0;
    let cashTotal = 0;
    let cashCount = 0;
    let qrisTotal = 0;
    let qrisCount = 0;

    for (const tx of scopedTransactions) {
      totalRevenue += tx.totalAmount;
      if (tx.paymentMethod === 'cash') {
        cashTotal += tx.totalAmount;
        cashCount += 1;
      } else {
        qrisTotal += tx.totalAmount;
        qrisCount += 1;
      }
    }

    return {
      totalRevenue,
      totalCount: scopedTransactions.length,
      cashTotal,
      cashCount,
      qrisTotal,
      qrisCount,
    };
  }, [scopedTransactions]);

  const handleExportCsv = () => {
    if (scopedTransactions.length === 0) return;
    const header = [
      'No Struk',
      'Waktu',
      'Pelanggan',
      'Tipe',
      'Metode',
      'Subtotal',
      'Diskon',
      'Pajak',
      'Total',
    ];
    const rows = scopedTransactions.map((tx) => [
      tx.receiptNumber,
      formatReceiptDateTime(tx.timestamp),
      `"${tx.customerName.replace(/"/g, '""')}"`,
      tx.orderType,
      tx.paymentMethod === 'cash' ? 'Tunai' : 'QRIS',
      tx.subtotal,
      tx.discountAmount,
      tx.taxAmount,
      tx.totalAmount,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sekopi-semata-transaksi-${dateScope}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 4-Column Flat Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#E6DEC8] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E6DEC8]">
        <div className="p-5">
          <div className="text-xs font-medium text-[#6E5D52]">
            Total Omzet ({dateScope === 'today' ? 'Hari Ini' : 'Semua'})
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#2C1E16]">
            {formatRupiah(metrics.totalRevenue)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#6E5D52]">
            Jumlah Transaksi
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#2C1E16]">
            {metrics.totalCount} nota
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#6E5D52]">
            Pembayaran Tunai · {metrics.cashCount} nota
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#2C1E16]">
            {formatRupiah(metrics.cashTotal)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#6E5D52]">
            Pembayaran QRIS · {metrics.qrisCount} nota
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#4A6B53]">
            {formatRupiah(metrics.qrisTotal)}
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white border border-[#E6DEC8] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E6DEC8] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Scope Segmented Buttons */}
            <div className="flex items-center p-1 bg-[#F3EDE4] rounded-lg">
              {[
                { id: 'today', label: 'Hari Ini' },
                { id: 'all', label: 'Semua Riwayat' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDateScope(opt.id as 'today' | 'all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    dateScope === opt.id
                      ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                      : 'text-[#6E5D52] hover:text-[#2C1E16]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Method Filter */}
            <div className="flex items-center p-1 bg-[#F3EDE4] rounded-lg">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'cash', label: 'Tunai' },
                { id: 'qris', label: 'QRIS' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setMethodFilter(opt.id as 'all' | PaymentMethod)
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    methodFilter === opt.id
                      ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                      : 'text-[#6E5D52] hover:text-[#2C1E16]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6E5D52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="No. struk / pelanggan..."
                aria-label="Cari riwayat transaksi"
                className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={scopedTransactions.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>

            {transactions.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus Riwayat</span>
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-1.5 bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 rounded-lg">
                <span className="text-xs font-medium text-[#B91C1C]">
                  Hapus semua?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-0.5 text-xs font-semibold text-white bg-[#B91C1C] rounded cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 text-xs text-[#6E5D52] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {scopedTransactions.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Receipt
              className="w-8 h-8 text-[#9A8B80] mx-auto stroke-[1.5]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-[#2C1E16]">
                Belum ada riwayat transaksi
              </h3>
              <p className="text-xs text-[#6E5D52] mt-1">
                Transaksi yang selesai dibayar di kasir akan muncul secara otomatis di sini.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToCashier}
              className="px-4 py-2 text-xs font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer"
            >
              Mulai Transaksi di Kasir
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#E6DEC8] text-xs font-semibold text-[#6E5D52]">
                  <th className="py-3 px-4">No. Struk</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Pelanggan & Tipe</th>
                  <th className="py-3 px-4">Ringkasan Item</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0] text-sm">
                {scopedTransactions.map((tx) => {
                  const totalQty = tx.items.reduce(
                    (s, i) => s + i.quantity,
                    0,
                  );
                  const previewNames = tx.items
                    .slice(0, 2)
                    .map((i) => `${i.name} (${i.quantity})`)
                    .join(', ');
                  const extra =
                    tx.items.length > 2
                      ? ` +${tx.items.length - 2} lainnya`
                      : '';
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-[#FAF7F2]/70 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num text-xs font-semibold text-[#2C1E16] whitespace-nowrap">
                        {tx.receiptNumber}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs text-[#6E5D52] whitespace-nowrap">
                        {formatReceiptDateTime(tx.timestamp)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-semibold text-[#2C1E16]">
                          {tx.customerName}
                        </div>
                        <div className="text-xs text-[#6E5D52]">
                          {tx.orderType}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#6E5D52] max-w-xs truncate">
                        {totalQty} item · {previewNames}
                        {extra}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-[#2C1E16] whitespace-nowrap">
                        {tx.paymentMethod === 'cash' ? 'Tunai' : 'QRIS'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#2C1E16] whitespace-nowrap">
                        {formatRupiah(tx.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewReceipt(tx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded-lg transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Lihat Struk</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
