import React, { useState } from 'react';
import { Coffee, Plus } from 'lucide-react';
import { CATEGORY_SHORT_LABELS } from '../data/menu';
import type { MenuItem } from '../types/pos';
import { formatRupiah } from '../utils/format';

interface MenuCardProps {
  item: MenuItem;
  inCartQty: number;
  customerFacing?: boolean;
  onSelect: (item: MenuItem) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({
  item,
  inCartQty,
  customerFacing = false,
  onSelect,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const soldOut = !item.isAvailable || item.stock <= 0;
  const remainingStock = Math.max(0, item.stock - inCartQty);

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => onSelect(item)}
      className={`group text-left flex flex-col bg-white border border-[#E6DEC8] rounded-xl overflow-hidden transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B53] ${
        soldOut
          ? 'opacity-55 cursor-not-allowed'
          : 'cursor-pointer hover:-translate-y-0.5 hover:border-[#C8BAA2]'
      }`}
    >
      {/* 4:3 Product Photo with Zero-Broken-Image Fallback */}
      <div className="relative aspect-[4/3] w-full bg-[#F3EDE4] overflow-hidden">
        {!imgFailed ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-gradient-to-br from-[#F3EDE4] to-[#E9DFCF] text-[#6E5D52]">
            <Coffee className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-medium line-clamp-1">{item.name}</span>
          </div>
        )}

        {inCartQty > 0 && !soldOut && (
          <div className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-[#2C1E16] text-[#FAF7F2] text-xs font-mono-num font-semibold rounded-md">
            {inCartQty} {customerFacing ? 'dipilih' : 'di tiket'}
          </div>
        )}
      </div>

      {/* Card Body: Unboxed Metadata -> Title -> Price */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 w-full">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#6E5D52]">
            <span>{CATEGORY_SHORT_LABELS[item.category]}</span>
            <span aria-hidden="true">·</span>
            {soldOut ? (
              <span className="font-medium text-[#B91C1C]">Habis</span>
            ) : customerFacing ? (
              <span>
                Tersedia{item.supportsTemp ? ' · Hot/Ice' : ''}
              </span>
            ) : (
              <span className="tabular-nums">
                Stok {remainingStock}
                {item.supportsTemp ? ' · Hot/Ice' : ''}
              </span>
            )}
          </div>

          <h3 className="mt-1 text-[15px] font-semibold text-[#2C1E16] leading-snug line-clamp-1">
            {item.name}
          </h3>
          <p className="mt-1 text-xs text-[#6E5D52] line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-2 border-t border-[#F0EAE0] flex items-center justify-between gap-2">
          <span className="font-mono-num text-[15px] font-semibold text-[#2C1E16]">
            {formatRupiah(item.price)}
          </span>

          <span
            className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
              soldOut
                ? 'text-[#9A8B80]'
                : 'text-[#4A6B53] group-hover:text-[#2C1E16]'
            }`}
          >
            {!soldOut && <Plus className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>
              {soldOut
                ? 'Tidak tersedia'
                : customerFacing
                  ? 'Pesan'
                  : 'Tambah'}
            </span>
          </span>
        </div>
      </div>
    </button>
  );
};
