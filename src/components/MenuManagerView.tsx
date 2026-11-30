import React, { useMemo, useState } from 'react';
import {
  Edit2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  Trash2,
} from 'lucide-react';
import { CATEGORY_SHORT_LABELS } from '../data/menu';
import type { CustomMenuInput } from '../hooks/usePosStore';
import type { MenuAudience, MenuItem, PosSettings } from '../types/pos';
import { formatRupiah } from '../utils/format';
import { MenuFormModal } from './MenuFormModal';

interface MenuManagerViewProps {
  menuItems: MenuItem[];
  settings: PosSettings;
  onToggleAvailability: (id: string) => void;
  onUpdateStock: (id: string, stock: number) => void;
  onUpdateItem: (id: string, input: CustomMenuInput) => void;
  onAddItem: (input: CustomMenuInput) => void;
  onDeleteCustomItem: (id: string) => void;
  onResetToFiles: () => void;
  onUpdateSettings: (patch: Partial<PosSettings>) => void;
  onNotify: (msg: string) => void;
}

export const MenuManagerView: React.FC<MenuManagerViewProps> = ({
  menuItems,
  settings,
  onToggleAvailability,
  onUpdateStock,
  onUpdateItem,
  onAddItem,
  onDeleteCustomItem,
  onResetToFiles,
  onUpdateSettings,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<'all' | MenuAudience>(
    'all',
  );
  const [showSettings, setShowSettings] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems.filter((m) => {
      const matchesAud =
        audienceFilter === 'all' || m.audience === audienceFilter;
      const matchesQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.sourceFile.toLowerCase().includes(q) ||
        CATEGORY_SHORT_LABELS[m.category].toLowerCase().includes(q);
      return matchesAud && matchesQ;
    });
  }, [menuItems, audienceFilter, query]);

  const availableCount = menuItems.filter(
    (m) => m.isAvailable && m.stock > 0,
  ).length;
  const publicCount = menuItems.filter((m) => m.audience === 'public').length;
  const staffCount = menuItems.filter((m) => m.audience === 'staff').length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2C1E16]">
            Kelola Menu & Stok Harian
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5D52] mt-1">
            {availableCount} dari {menuItems.length} tersedia · {publicCount} menu pelanggan · {staffCount} menu khusus pegawai (Rp 10k – Rp 50k)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            <span>Pengaturan Struk, Pajak & PIN</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#6E5D52] bg-[#FAF7F2] border border-[#E6DEC8] hover:text-[#2C1E16] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Sinkronkan File Menu</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 rounded-lg">
              <span className="text-xs font-medium text-[#B91C1C]">
                Reset stok & menu kustom?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetToFiles();
                  setConfirmReset(false);
                  onNotify('Menu disinkronkan ulang ke struktur file bawaan.');
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-[#B91C1C] rounded cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs font-medium text-[#6E5D52] cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Menu</span>
          </button>
        </div>
      </div>

      {/* Collapsible Store, Tax & Staff PIN Settings */}
      {showSettings && (
        <section
          aria-label="Pengaturan Struk, Pajak dan PIN Pegawai"
          className="bg-white border border-[#E6DEC8] rounded-xl p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EAE0] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#2C1E16]">
                Pengaturan Kedai, Struk, Pajak & Akses Pegawai
              </h2>
              <p className="text-xs text-[#6E5D52]">
                Perubahan otomatis tersimpan di browser lokal perangkat kasir ini.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#2C1E16] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.taxEnabled}
                  onChange={(e) => {
                    onUpdateSettings({ taxEnabled: e.target.checked });
                    onNotify(
                      e.target.checked
                        ? 'Pajak PB1 10% diaktifkan.'
                        : 'Pajak PB1 dinonaktifkan (0%).',
                    );
                  }}
                  className="w-4 h-4 accent-[#4A6B53]"
                />
                <span>Aktifkan Pajak PB1 (10%)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#2C1E16] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireStaffPin}
                  onChange={(e) => {
                    onUpdateSettings({ requireStaffPin: e.target.checked });
                    onNotify(
                      e.target.checked
                        ? 'Kunci PIN pegawai diaktifkan.'
                        : 'Kunci PIN pegawai dinonaktifkan.',
                    );
                  }}
                  className="w-4 h-4 accent-[#4A6B53]"
                />
                <span>Wajibkan PIN ke Mode Pegawai</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-1">
                Nama Kedai di Struk
              </label>
              <input
                type="text"
                value={settings.storeName}
                onChange={(e) =>
                  onUpdateSettings({ storeName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-1">
                Alamat Singkat
              </label>
              <input
                type="text"
                value={settings.storeAddress}
                onChange={(e) =>
                  onUpdateSettings({ storeAddress: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-1">
                Nomor Telepon
              </label>
              <input
                type="text"
                value={settings.storePhone}
                onChange={(e) =>
                  onUpdateSettings({ storePhone: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-1">
                Catatan Kaki Struk
              </label>
              <input
                type="text"
                value={settings.receiptFooter}
                onChange={(e) =>
                  onUpdateSettings({ receiptFooter: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5D52] mb-1">
                PIN Akses Pegawai
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={settings.staffPin}
                onChange={(e) =>
                  onUpdateSettings({
                    staffPin: e.target.value.replace(/[^0-9]/g, '') || '1234',
                  })
                }
                className="w-full px-3 py-2 font-mono-num text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>
          </div>
        </section>
      )}

      {/* Search, Audience Filter & Table */}
      <div className="bg-white border border-[#E6DEC8] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E6DEC8] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="w-4 h-4 text-[#6E5D52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama menu atau file sumber..."
                aria-label="Cari menu dalam daftar stok"
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
              />
            </div>

            <div className="flex items-center p-1 bg-[#F3EDE4] rounded-lg">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'public', label: 'Menu Pelanggan' },
                { id: 'staff', label: 'Khusus Pegawai' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setAudienceFilter(opt.id as 'all' | MenuAudience)
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    audienceFilter === opt.id
                      ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                      : 'text-[#6E5D52] hover:text-[#2C1E16]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs text-[#6E5D52]">
            Menampilkan {filteredItems.length} menu
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E6DEC8] text-xs font-semibold text-[#6E5D52]">
                <th className="py-3 px-4">Menu & Sumber Data</th>
                <th className="py-3 px-4">Tampil Untuk</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Harga</th>
                <th className="py-3 px-4 text-center">Stok Harian</th>
                <th className="py-3 px-4">Ketersediaan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE0] text-sm">
              {filteredItems.map((item) => {
                const available = item.isAvailable && item.stock > 0;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#FAF7F2]/70 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#2C1E16]">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#6E5D52] font-mono-num">
                        {item.source === 'file'
                          ? `file: ${item.sourceFile}`
                          : 'kustom kasir'}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <span
                        className={
                          item.audience === 'staff'
                            ? 'font-semibold text-[#4A6B53]'
                            : 'text-[#6E5D52]'
                        }
                      >
                        {item.audience === 'staff'
                          ? 'Khusus Pegawai'
                          : 'Pelanggan & Kasir'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-xs text-[#6E5D52] whitespace-nowrap">
                      {CATEGORY_SHORT_LABELS[item.category]}
                    </td>

                    <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#2C1E16] whitespace-nowrap">
                      {formatRupiah(item.price)}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStock(item.id, Math.max(0, item.stock - 1))
                          }
                          aria-label={`Kurangi stok ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={999}
                          value={item.stock}
                          onChange={(e) =>
                            onUpdateStock(item.id, Number(e.target.value) || 0)
                          }
                          aria-label={`Jumlah stok ${item.name}`}
                          className="w-14 py-1 text-center font-mono-num text-xs font-semibold bg-[#FAF7F2] border border-[#E6DEC8] rounded text-[#2C1E16]"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateStock(item.id, item.stock + 1)}
                          aria-label={`Tambah stok ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleAvailability(item.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          available
                            ? 'bg-[#EDF3EE] border-[#C5D8C9] text-[#2C1E16]'
                            : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                        }`}
                      >
                        {available ? 'Tersedia' : 'Habis'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-2 text-[#6E5D52] hover:text-[#2C1E16] hover:bg-[#F3EDE4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {item.source === 'custom' && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCustomItem(item.id);
                              onNotify(`Menu "${item.name}" dihapus.`);
                            }}
                            aria-label={`Hapus ${item.name}`}
                            className="p-2 text-[#6E5D52] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {(isCreating || editingItem) && (
        <MenuFormModal
          initialItem={editingItem}
          onClose={() => {
            setIsCreating(false);
            setEditingItem(null);
          }}
          onSave={(input) => {
            if (editingItem) {
              onUpdateItem(editingItem.id, input);
              onNotify(`Menu "${input.name}" berhasil diperbarui.`);
            } else {
              onAddItem(input);
              onNotify(`Menu "${input.name}" ditambahkan ke daftar kasir.`);
            }
          }}
        />
      )}
    </div>
  );
};
