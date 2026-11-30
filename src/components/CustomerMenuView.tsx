import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/menu';
import type {
  CartItem,
  CustomerOrder,
  CustomerView,
  MenuCategory,
  MenuItem,
  OrderType,
  TemperatureOption,
} from '../types/pos';
import { formatReceiptDateTime, formatRupiah } from '../utils/format';
import { MenuCard } from './MenuCard';
import { VariantModal } from './VariantModal';

interface CustomerMenuViewProps {
  customerView: CustomerView;
  onChangeView: (view: CustomerView) => void;
  publicMenuItems: MenuItem[];
  customerCart: CartItem[];
  custOrderName: string;
  onCustOrderNameChange: (name: string) => void;
  custOrderType: OrderType;
  onCustOrderTypeChange: (type: OrderType) => void;
  customerSubtotal: number;
  customerTotalQty: number;
  customerOrders: CustomerOrder[];
  onAddToCustomerCart: (
    item: MenuItem,
    temperature: TemperatureOption,
    note?: string,
  ) => void;
  onUpdateCustomerCartQty: (cartItemId: string, delta: number) => void;
  onRemoveFromCustomerCart: (cartItemId: string) => void;
  onClearCustomerCart: () => void;
  onSubmitOrder: () => CustomerOrder | null;
}

const PUBLIC_CATEGORIES: (MenuCategory | 'all')[] = [
  'all',
  'espresso',
  'signature',
  'non-coffee',
  'pastry',
];

export const CustomerMenuView: React.FC<CustomerMenuViewProps> = ({
  customerView,
  onChangeView,
  publicMenuItems,
  customerCart,
  custOrderName,
  onCustOrderNameChange,
  custOrderType,
  onCustOrderTypeChange,
  customerSubtotal,
  customerTotalQty,
  customerOrders,
  onAddToCustomerCart,
  onUpdateCustomerCartQty,
  onRemoveFromCustomerCart,
  onClearCustomerCart,
  onSubmitOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    MenuCategory | 'all'
  >('all');
  const [variantTarget, setVariantTarget] = useState<MenuItem | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<CustomerOrder | null>(
    null,
  );
  const orderPanelRef = useRef<HTMLElement | null>(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicMenuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [publicMenuItems, selectedCategory, searchQuery]);

  const cartQtyByMenu = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of customerCart) {
      map[c.menuId] = (map[c.menuId] ?? 0) + c.quantity;
    }
    return map;
  }, [customerCart]);

  const handleSelectMenu = (item: MenuItem) => {
    if (!item.isAvailable || item.stock <= 0) return;
    if (item.supportsTemp) {
      setVariantTarget(item);
    } else {
      onAddToCustomerCart(item, item.defaultTemp, '');
    }
  };

  const handleSendOrder = () => {
    const created = onSubmitOrder();
    if (created) {
      setSubmittedOrder(created);
    }
  };

  if (customerView === 'orders') {
    return (
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#2C1E16]">
              Status Pesanan Pelanggan
            </h1>
            <p className="text-xs sm:text-sm text-[#6E5D52] mt-1">
              Pantau antrean pesanan yang telah dikirim ke meja kasir Sekopi Semata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeView('menu')}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Kembali ke Menu Kedai
          </button>
        </div>

        {customerOrders.length === 0 ? (
          <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 text-center space-y-3">
            <Clock
              className="w-8 h-8 text-[#9A8B80] mx-auto stroke-[1.5]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-[#2C1E16]">
                Belum ada pesanan dikirim
              </h2>
              <p className="text-xs text-[#6E5D52] mt-1">
                Pilih kopi atau pastry favorit Anda dari Menu Kedai lalu kirim ke kasir.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeView('menu')}
              className="px-4 py-2 text-xs font-medium text-[#FAF7F2] bg-[#2C1E16] rounded-lg cursor-pointer"
            >
              Lihat Menu Kedai
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customerOrders.map((order) => {
              const statusLabel =
                order.status === 'pending'
                  ? 'Menunggu Pembayaran di Kasir'
                  : order.status === 'completed'
                    ? 'Sudah Diproses Kasir'
                    : 'Dibatalkan';
              const statusTone =
                order.status === 'pending'
                  ? 'text-[#B45309]'
                  : order.status === 'completed'
                    ? 'text-[#4A6B53]'
                    : 'text-[#B91C1C]';

              return (
                <div
                  key={order.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-[#F0EAE0] pb-3">
                    <div>
                      <div className="font-mono-num text-base font-bold text-[#2C1E16]">
                        {order.queueNumber}
                      </div>
                      <div className="text-xs text-[#6E5D52] mt-0.5">
                        {order.customerName} · {order.orderType} ·{' '}
                        {formatReceiptDateTime(order.createdAt)}
                      </div>
                    </div>
                    <span className={`text-xs font-semibold ${statusTone}`}>
                      {statusLabel}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs">
                    {order.items.map((item) => (
                      <li
                        key={item.cartItemId}
                        className="flex justify-between gap-2 text-[#2C1E16]"
                      >
                        <span>
                          {item.quantity}x {item.name}
                          {item.temperature !== 'Regular'
                            ? ` (${item.temperature})`
                            : ''}
                          {item.note ? ` · ${item.note}` : ''}
                        </span>
                        <span className="font-mono-num shrink-0">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-[#F0EAE0] flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#6E5D52]">
                      Total Estimasi
                    </span>
                    <span className="font-mono-num text-base font-bold text-[#2C1E16]">
                      {formatRupiah(order.subtotal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 space-y-6">
      {/* Warm Customer Welcome Banner */}
      <div className="bg-white border border-[#E6DEC8] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-medium text-[#4A6B53]">
            Menu Pelanggan Sekopi Semata · Harga mulai Rp 10.000 – Rp 50.000
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2C1E16] text-balance">
            Pilih Seduhan & Pastry Favorit Anda
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5D52]">
            Pesan langsung dari meja Anda, lalu kirim tiket pesanan untuk dibayar di kasir Sekopi Semata.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeView('orders')}
          className="px-4 py-2 text-xs sm:text-sm font-medium text-[#2C1E16] bg-[#FAF7F2] border border-[#E6DEC8] hover:border-[#C8BAA2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Lihat Status Pesanan
        </button>
      </div>

      {/* Confirmation Banner after customer sends order */}
      {submittedOrder && (
        <div className="bg-[#EDF3EE] border border-[#C5D8C9] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-5 h-5 text-[#4A6B53] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <div className="text-sm font-semibold text-[#2C1E16]">
                Pesanan {submittedOrder.queueNumber} berhasil dikirim ke kasir
              </div>
              <p className="text-xs text-[#57493F] mt-0.5">
                Atas nama {submittedOrder.customerName} ({submittedOrder.orderType}) · Total{' '}
                <span className="font-mono-num font-semibold">
                  {formatRupiah(submittedOrder.subtotal)}
                </span>
                . Silakan sebutkan nomor antrean di kasir untuk pembayaran.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeView('orders')}
              className="px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-white border border-[#C5D8C9] rounded-lg cursor-pointer"
            >
              Cek Antrean
            </button>
            <button
              type="button"
              onClick={() => setSubmittedOrder(null)}
              aria-label="Tutup notifikasi pesanan"
              className="p-2 text-[#4A6B53] hover:text-[#2C1E16] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Public Menu Grid */}
        <section className="lg:col-span-8 space-y-5" aria-label="Menu Pelanggan">
          <div className="bg-white border border-[#E6DEC8] rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#6E5D52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kopi susu, matcha, atau croissant..."
                  aria-label="Cari menu kedai"
                  className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E5D52] hover:text-[#2C1E16] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="text-xs text-[#6E5D52] whitespace-nowrap shrink-0">
                {filteredMenu.length} pilihan menu
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-[#F3EDE4] rounded-lg overflow-x-auto">
              {PUBLIC_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                        : 'text-[#6E5D52] hover:text-[#2C1E16]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredMenu.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredMenu.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  inCartQty={cartQtyByMenu[item.id] ?? 0}
                  customerFacing
                  onSelect={handleSelectMenu}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center space-y-3">
              <Coffee
                className="w-8 h-8 text-[#9A8B80] mx-auto stroke-[1.5]"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-[#2C1E16]">
                Menu tidak ditemukan
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 text-xs font-medium text-[#2C1E16] bg-[#F3EDE4] rounded-lg cursor-pointer"
              >
                Tampilkan Semua Menu
              </button>
            </div>
          )}
        </section>

        {/* Right: Customer Order Basket */}
        <aside
          ref={orderPanelRef}
          aria-label="Pesanan Saya"
          className="lg:col-span-4 lg:sticky lg:top-22 bg-white border border-[#E6DEC8] rounded-xl flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-[#E6DEC8] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#2C1E16]">
                Pesanan Saya
              </h2>
              {customerCart.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCustomerCart}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kosongkan</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EDE4] rounded-lg">
              {(['Dine In', 'Take Away'] as OrderType[]).map((type) => {
                const active = custOrderType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onCustOrderTypeChange(type)}
                    className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                        : 'text-[#6E5D52] hover:text-[#2C1E16]'
                    }`}
                  >
                    {type === 'Dine In' ? 'Makan di Tempat' : 'Bawa Pulang'}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={custOrderName}
              onChange={(e) => onCustOrderNameChange(e.target.value)}
              placeholder="Nama Anda atau Nomor Meja (cth: Meja 3)"
              aria-label="Nama pelanggan atau nomor meja"
              className="w-full px-3.5 py-2 text-xs bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
            />
          </div>

          <div className="p-4 max-h-[360px] overflow-y-auto divide-y divide-[#F0EAE0]">
            {customerCart.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <ShoppingBag
                  className="w-7 h-7 text-[#9A8B80] mx-auto stroke-[1.5]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[#2C1E16]">
                  Belum ada menu dipilih
                </p>
                <p className="text-xs text-[#6E5D52] max-w-[24ch] mx-auto">
                  Ketuk menu di sebelah kiri untuk menambahkan ke pesanan Anda.
                </p>
              </div>
            ) : (
              customerCart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#2C1E16] truncate">
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-[#6E5D52] flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-num">
                        {formatRupiah(item.unitPrice)}
                      </span>
                      {item.temperature !== 'Regular' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.temperature}</span>
                        </>
                      )}
                      {item.note && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="italic truncate max-w-[160px]">
                            {item.note}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="inline-flex items-center border border-[#E6DEC8] rounded-lg bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomerCartQty(item.cartItemId, -1)
                          }
                          aria-label={`Kurangi ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1E16] hover:bg-[#F3EDE4] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono-num text-xs font-semibold text-[#2C1E16]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomerCartQty(item.cartItemId, 1)
                          }
                          aria-label={`Tambah ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1E16] hover:bg-[#F3EDE4] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onRemoveFromCustomerCart(item.cartItemId)
                        }
                        aria-label={`Hapus ${item.name}`}
                        className="p-1.5 text-[#9A8B80] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="font-mono-num text-sm font-semibold text-[#2C1E16] shrink-0">
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 bg-[#FAF7F2] border-t border-[#E6DEC8] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-[#6E5D52]">
                Total ({customerTotalQty} item)
              </span>
              <span className="font-mono-num text-xl font-bold text-[#2C1E16]">
                {formatRupiah(customerSubtotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={customerCart.length === 0}
              onClick={handleSendOrder}
              className="w-full py-3 px-4 text-sm font-semibold text-[#FAF7F2] bg-[#4A6B53] hover:bg-[#3D5945] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              Kirim Pesanan ke Kasir
            </button>
          </div>
        </aside>
      </div>

      {/* Compact Mobile Bottom Bar */}
      {customerCart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[#E6DEC8] px-4 py-3 flex items-center justify-between gap-4 shadow-md">
          <div>
            <div className="text-xs text-[#6E5D52]">
              {customerTotalQty} item · {custOrderType}
            </div>
            <div className="font-mono-num text-base font-bold text-[#2C1E16]">
              {formatRupiah(customerSubtotal)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                orderPanelRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
              className="px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-[#F3EDE4] rounded-lg cursor-pointer"
            >
              Lihat Pesanan
            </button>
            <button
              type="button"
              onClick={handleSendOrder}
              className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#4A6B53] rounded-lg cursor-pointer"
            >
              Kirim ke Kasir
            </button>
          </div>
        </div>
      )}

      {variantTarget && (
        <VariantModal
          item={variantTarget}
          onClose={() => setVariantTarget(null)}
          onConfirm={(item, temp, note) =>
            onAddToCustomerCart(item, temp, note)
          }
        />
      )}
    </div>
  );
};
