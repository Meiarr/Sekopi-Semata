import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  MAX_MENU_PRICE,
  MIN_MENU_PRICE,
} from '../data/menu';
import type { CustomMenuInput } from '../hooks/usePosStore';
import type {
  MenuAudience,
  MenuCategory,
  MenuImageKey,
  MenuItem,
  TemperatureOption,
} from '../types/pos';
import { formatRupiah } from '../utils/format';

interface MenuFormModalProps {
  initialItem?: MenuItem | null;
  onClose: () => void;
  onSave: (input: CustomMenuInput) => void;
}

const IMAGE_OPTIONS: { key: MenuImageKey; label: string }[] = [
  { key: 'iced_aren_latte', label: 'Es Kopi Susu / Latte' },
  { key: 'hot_cappuccino', label: 'Cappuccino / Hot Coffee' },
  { key: 'americano_espresso', label: 'Espresso / Americano' },
  { key: 'iced_matcha', label: 'Matcha / Teh Dingin' },
  { key: 'chocolate_berry', label: 'Cokelat / Minuman Gelap' },
  { key: 'butter_croissant', label: 'Croissant / Pastry' },
];

export const MenuFormModal: React.FC<MenuFormModalProps> = ({
  initialItem,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initialItem?.name ?? '');
  const [category, setCategory] = useState<MenuCategory>(
    initialItem?.category ?? 'signature',
  );
  const [audience, setAudience] = useState<MenuAudience>(
    initialItem?.audience ?? 'public',
  );
  const [price, setPrice] = useState<string>(
    String(initialItem?.price ?? 22000),
  );
  const [stock, setStock] = useState<string>(
    String(initialItem?.stock ?? 20),
  );
  const [description, setDescription] = useState(
    initialItem?.description ?? '',
  );
  const [imageKey, setImageKey] = useState<MenuImageKey>(
    initialItem?.imageKey ?? 'iced_aren_latte',
  );
  const [supportsTemp, setSupportsTemp] = useState<boolean>(
    initialItem?.supportsTemp ?? true,
  );
  const [defaultTemp, setDefaultTemp] = useState<TemperatureOption>(
    initialItem?.defaultTemp ?? 'Ice',
  );
  const [error, setError] = useState<string>('');

  const handleCategoryChange = (nextCategory: MenuCategory) => {
    setCategory(nextCategory);
    if (nextCategory === 'staff') {
      setAudience('staff');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price.replace(/[^0-9]/g, ''));
    const numericStock = Number(stock.replace(/[^0-9]/g, ''));

    if (!trimmedName) {
      setError('Nama menu wajib diisi.');
      return;
    }
    if (
      Number.isNaN(numericPrice) ||
      numericPrice < MIN_MENU_PRICE ||
      numericPrice > MAX_MENU_PRICE
    ) {
      setError(
        `Harga menu kedai harus di antara ${formatRupiah(MIN_MENU_PRICE)} sampai ${formatRupiah(MAX_MENU_PRICE)}.`,
      );
      return;
    }

    onSave({
      name: trimmedName,
      category,
      audience,
      price: numericPrice,
      description: description.trim() || 'Racikan spesial Sekopi Semata.',
      imageKey,
      supportsTemp,
      defaultTemp: supportsTemp ? defaultTemp : 'Regular',
      stock: Number.isNaN(numericStock) ? 0 : numericStock,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C1E16]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-form-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E6DEC8] rounded-xl overflow-hidden shadow-lg max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E6DEC8] flex items-center justify-between gap-4">
          <h2
            id="menu-form-title"
            className="font-display text-lg font-semibold text-[#2C1E16]"
          >
            {initialItem ? 'Ubah Data Menu' : 'Tambah Menu Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form menu"
            className="p-2 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="menu-name"
              className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
            >
              Nama Menu
            </label>
            <input
              id="menu-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Hazelnut Oat Latte"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
            />
          </div>

          {/* Target Audience: Customer vs Staff-Only */}
          <div>
            <span className="block text-xs font-semibold text-[#6E5D52] mb-1.5">
              Tampil di Menu
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3EDE4] rounded-lg">
              {[
                { id: 'public', label: 'Pelanggan & Kasir' },
                { id: 'staff', label: 'Khusus Pegawai / Kasir' },
              ].map((opt) => {
                const active = audience === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAudience(opt.id as MenuAudience)}
                    className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                        : 'text-[#6E5D52] hover:text-[#2C1E16]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="menu-category"
                className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
              >
                Kategori
              </label>
              <select
                id="menu-category"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as MenuCategory)
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              >
                {(
                  [
                    'espresso',
                    'signature',
                    'non-coffee',
                    'pastry',
                    'staff',
                  ] as MenuCategory[]
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="menu-image"
                className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
              >
                Foto Tampilan
              </label>
              <select
                id="menu-image"
                value={imageKey}
                onChange={(e) => setImageKey(e.target.value as MenuImageKey)}
                disabled={initialItem?.source === 'file'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] disabled:opacity-60 focus:outline-none focus:border-[#4A6B53]"
              >
                {IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="menu-price"
                className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
              >
                Harga (Rp 10.000 – Rp 50.000)
              </label>
              <input
                id="menu-price"
                type="number"
                min={MIN_MENU_PRICE}
                max={MAX_MENU_PRICE}
                step={500}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 font-mono-num text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>

            <div>
              <label
                htmlFor="menu-stock"
                className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
              >
                Stok Harian
              </label>
              <input
                id="menu-stock"
                type="number"
                min={0}
                max={999}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono-num text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-description"
              className="block text-xs font-semibold text-[#6E5D52] mb-1.5"
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="menu-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Komposisi atau rasa utama menu..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#2C1E16] cursor-pointer">
              <input
                type="checkbox"
                checked={supportsTemp}
                onChange={(e) => setSupportsTemp(e.target.checked)}
                className="w-4 h-4 accent-[#4A6B53]"
              />
              <span>Tersedia pilihan Hot / Ice</span>
            </label>

            {supportsTemp && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6E5D52]">Default:</span>
                {(['Ice', 'Hot'] as TemperatureOption[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDefaultTemp(opt)}
                    className={`px-3 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                      defaultTemp === opt
                        ? 'bg-[#EDF3EE] border-[#4A6B53] text-[#2C1E16]'
                        : 'bg-[#FAF7F2] border-[#E6DEC8] text-[#6E5D52]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#E6DEC8] flex items-center justify-end gap-2.5">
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
              {initialItem ? 'Simpan Perubahan' : 'Tambah Menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
