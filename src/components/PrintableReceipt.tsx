import React from 'react';
import type { PosSettings, Transaction } from '../types/pos';
import { formatReceiptDateTime, formatRupiah } from '../utils/format';

interface PrintableReceiptProps {
  transaction: Transaction;
  settings: PosSettings;
}

export const PrintableReceipt: React.FC<PrintableReceiptProps> = ({
  transaction,
  settings,
}) => {
  return (
    <div className="bg-white text-[#1C1612] font-mono-num text-xs leading-relaxed p-5">
      {/* Store Header */}
      <div className="text-center pb-3 border-b border-dashed border-[#CBBFA8]">
        <div className="font-display text-lg font-bold tracking-tight text-[#2C1E16]">
          {settings.storeName}
        </div>
        <p className="mt-1 text-[11px] text-[#57493F] font-sans">
          {settings.storeAddress}
        </p>
        <p className="text-[11px] text-[#57493F]">{settings.storePhone}</p>
      </div>

      {/* Receipt Metadata */}
      <div className="py-3 border-b border-dashed border-[#CBBFA8] space-y-1 text-[11px]">
        <div className="flex justify-between gap-2">
          <span className="text-[#6E5D52]">No. Struk</span>
          <span className="font-semibold">{transaction.receiptNumber}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#6E5D52]">Waktu</span>
          <span>{formatReceiptDateTime(transaction.timestamp)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#6E5D52]">Pelanggan</span>
          <span>
            {transaction.customerName} ({transaction.orderType})
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="py-3 border-b border-dashed border-[#CBBFA8] space-y-2.5">
        {transaction.items.map((item) => (
          <div key={item.cartItemId}>
            <div className="flex justify-between gap-2 font-sans font-medium text-[#2C1E16]">
              <span>
                {item.name}
                {item.temperature !== 'Regular' ? ` (${item.temperature})` : ''}
              </span>
              <span className="font-mono-num shrink-0">
                {formatRupiah(item.unitPrice * item.quantity)}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-[#6E5D52]">
              <span>
                {item.quantity} x {formatRupiah(item.unitPrice)}
              </span>
            </div>
            {item.note && (
              <div className="text-[11px] text-[#6E5D52] font-sans italic">
                Catatan: {item.note}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="py-3 border-b border-dashed border-[#CBBFA8] space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-[#6E5D52]">Subtotal</span>
          <span>{formatRupiah(transaction.subtotal)}</span>
        </div>
        {transaction.discountAmount > 0 && (
          <div className="flex justify-between text-[#4A6B53]">
            <span>Diskon ({transaction.discountPercent}%)</span>
            <span>-{formatRupiah(transaction.discountAmount)}</span>
          </div>
        )}
        {transaction.taxAmount > 0 && (
          <div className="flex justify-between">
            <span className="text-[#6E5D52]">
              Pajak PB1 ({transaction.taxPercent}%)
            </span>
            <span>{formatRupiah(transaction.taxAmount)}</span>
          </div>
        )}
        <div className="pt-1.5 flex justify-between text-sm font-bold text-[#2C1E16]">
          <span>TOTAL</span>
          <span>{formatRupiah(transaction.totalAmount)}</span>
        </div>
      </div>

      {/* Payment */}
      <div className="py-3 border-b border-dashed border-[#CBBFA8] space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-[#6E5D52]">Metode</span>
          <span className="font-semibold">
            {transaction.paymentMethod === 'cash' ? 'Tunai' : 'QRIS / Non-Tunai'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6E5D52]">Dibayar</span>
          <span>{formatRupiah(transaction.amountPaid)}</span>
        </div>
        {transaction.paymentMethod === 'cash' && (
          <div className="flex justify-between font-semibold">
            <span className="text-[#6E5D52]">Kembalian</span>
            <span>{formatRupiah(transaction.changeAmount)}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="pt-3 text-center text-[11px] text-[#6E5D52] font-sans">
        <p>{settings.receiptFooter}</p>
      </div>
    </div>
  );
};
