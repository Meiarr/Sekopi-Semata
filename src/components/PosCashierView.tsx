import React, { useMemo, useRef, useState } from 'react';
import {
  BellRing,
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
  MenuCategory,
  MenuItem,
  OrderType,
  TemperatureOption,
} from '../types/pos';
import { formatRupiah, formatShortTime } from '../utils/format';
import { MenuCard } from './MenuCard';
import { VariantModal } from './VariantModal';

interface PosCashierViewProps {
  menuItems: MenuItem[];
  cart: CartItem[];
  customerName: string;
  onCustomerNameChange: (name: string) => void;
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  discountPercent: number;
  onDiscountPercentChange: (pct: number) => void;
  subtotal: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  totalCartQty: number;
  pendingCustomerOrders: CustomerOrder[];
  activeQueueOrderId: string | null;
  onLoadCustomerOrder: (orderId: string) => void;
  onCancelCustomerOrder: (orderId: string) => void;
  onAddToCart: (
    item: MenuItem,
    temperature: TemperatureOption,
    note?: string,
  ) => void;
  onUpdateCartQty: (cartItemId: string, delta: number) => void;
  onRemoveFromCart: (cartItemId: string) => void;
  onClearCart: () => void;
  onOpenPayment: () => void;
}

const CATEGORIES: (MenuCategory | 'all')[] = [
  'all',
  'espresso',
  'signature',
  'non-coffee',
  'pastry',
  'staff',
];

const DISCOUNT_OPTIONS = [0, 5, 10, 15];

export const PosCashierView: React.FC<PosCashierViewProps> = ({
  menuItems,
  cart,
  customerName,
  onCustomerNameChange,
  orderType,
  onOrderTypeChange,
  discountPercent,
  onDiscountPercentChange,
  subtotal,
  discountAmount,
  taxPercent,
  taxAmount,
  totalAmount,
  totalCartQty,
  pendingCustomerOrders,
  activeQueueOrderId,
  onLoadCustomerOrder,
  onCancelCustomerOrder,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onOpenPayment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    MenuCategory | 'all'
  >('all');
  const [variantTarget, setVariantTarget] = useState<MenuItem | null>(null);
  const ticketRef = useRef<HTMLElement | null>(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const cartQtyByMenu = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of cart) {
      map[c.menuId] = (map[c.menuId] ?? 0) + c.quantity;
    }
    return map;
  }, [cart]);

  const handleSelectMenu = (item: MenuItem) => {
    if (!item.isAvailable || item.stock <= 0) return;
    if (item.supportsTemp) {
      setVariantTarget(item);
    } else {
      onAddToCart(item, item.defaultTemp, '');
    }
  };

  const scrollToTicket = () => {
    ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 space-y-5">
      {/* Incoming Customer Self-Orders Queue */}
      {pendingCustomerOrders.length > 0 && (
        <section
          aria-label="Antrean Pesanan Masuk dari Menu Pelanggan"
          className="bg-white border border-[#E6DEC8] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BellRing
                className="w-4 h-4 text-[#4A6B53]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-semibold text-[#2C1E16]">
                Pesanan Masuk dari Menu Pelanggan ({pendingCustomerOrders.length})
              </h2>
            </div>
            <span className="text-xs text-[#6E5D52]">
              Klik Proses ke Kasir untuk melanjutkan pembayaran
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {pendingCustomerOrders.map((order) => {
              const isLoaded = activeQueueOrderId === order.id;
              const itemCount = order.items.reduce(
                (s, i) => s + i.quantity,
                0,
              );
              return (
                <div
                  key={order.id}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                    isLoaded
                      ? 'bg-[#EDF3EE] border-[#4A6B53]'
                      : 'bg-[#FAF7F2] border-[#E6DEC8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono-num text-xs font-bold text-[#2C1E16]">
                        {order.queueNumber} · {order.customerName}
                      </div>
                      <div className="text-xs text-[#6E5D52] mt-0.5">
                        {order.orderType} · {itemCount} item ·{' '}
                        {formatShortTime(order.createdAt)}
                      </div>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-[#2C1E16]">
                      {formatRupiah(order.subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onCancelCustomerOrder(order.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                    >
                      Batalkan
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadCustomerOrder(order.id)}
                      className="px-3 py-1.5 text-xs font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-md transition-colors cursor-pointer"
                    >
                      {isLoaded ? 'Sedang di Tiket' : 'Proses ke Kasir'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Menu Catalog (65%) */}
        <section className="lg:col-span-8 space-y-5" aria-label="Katalog Menu Kasir">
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
                  placeholder="Cari kopi, matcha, pastry, atau menu pegawai..."
                  aria-label="Cari menu kasir"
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
                <span>{filteredMenu.length} menu kasir</span>
                <span aria-hidden="true" className="mx-1.5">
                  ·
                </span>
                <span className="font-mono-num">Rp 10k – 50k</span>
              </div>
            </div>

            {/* Category Segmented Tabs (Includes Staff-Only Menu Category) */}
            <div className="flex items-center gap-1.5 p-1 bg-[#F3EDE4] rounded-lg overflow-x-auto">
              {CATEGORIES.map((cat) => {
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
              <div>
                <h3 className="text-sm font-semibold text-[#2C1E16]">
                  Menu tidak ditemukan
                </h3>
                <p className="text-xs text-[#6E5D52] mt-1">
                  Tidak ada menu yang cocok dengan kata kunci atau kategori yang dipilih.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 text-xs font-medium text-[#2C1E16] bg-[#F3EDE4] hover:bg-[#E6DEC8] rounded-lg transition-colors cursor-pointer"
              >
                Tampilkan Semua Menu
              </button>
            </div>
          )}
        </section>

        {/* Right Column: Order Ticket / Cart Panel (35%) */}
        <aside
          ref={ticketRef}
          aria-label="Tiket Pesanan Kasir"
          className="lg:col-span-4 lg:sticky lg:top-22 bg-white border border-[#E6DEC8] rounded-xl flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-[#E6DEC8] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#2C1E16]">
                Tiket Pesanan
              </h2>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kosongkan</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EDE4] rounded-lg">
              {(['Dine In', 'Take Away'] as OrderType[]).map((type) => {
                const active = orderType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onOrderTypeChange(type)}
                    className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#2C1E16] font-semibold shadow-xs'
                        : 'text-[#6E5D52] hover:text-[#2C1E16]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={customerName}
              onChange={(e) => onCustomerNameChange(e.target.value)}
              placeholder="Nama pelanggan, pegawai, atau nomor meja"
              aria-label="Nama pelanggan atau nomor meja"
              className="w-full px-3.5 py-2 text-xs bg-[#FAF7F2] border border-[#E6DEC8] rounded-lg text-[#2C1E16] placeholder:text-[#9A8B80] focus:outline-none focus:border-[#4A6B53]"
            />
          </div>

          <div className="p-4 max-h-[360px] overflow-y-auto divide-y divide-[#F0EAE0]">
            {cart.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <ShoppingBag
                  className="w-7 h-7 text-[#9A8B80] mx-auto stroke-[1.5]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[#2C1E16]">
                  Tiket masih kosong
                </p>
                <p className="text-xs text-[#6E5D52] max-w-[24ch] mx-auto">
                  Pilih menu di sebelah kiri atau muat antrean pesanan pelanggan.
                </p>
              </div>
            ) : (
              cart.map((item) => (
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
                          onClick={() => onUpdateCartQty(item.cartItemId, -1)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1E16] hover:bg-[#F3EDE4] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono-num text-xs font-semibold text-[#2C1E16]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(item.cartItemId, 1)}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1E16] hover:bg-[#F3EDE4] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(item.cartItemId)}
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

          <div className="p-4 bg-[#FAF7F2] border-t border-[#E6DEC8] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6E5D52]">Diskon</span>
              <div className="flex items-center gap-1">
                {DISCOUNT_OPTIONS.map((pct) => {
                  const active = discountPercent === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => onDiscountPercentChange(pct)}
                      className={`px-2.5 py-1 text-xs font-mono-num rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EDF3EE] border-[#4A6B53] text-[#2C1E16] font-semibold'
                          : 'bg-white border-[#E6DEC8] text-[#6E5D52] hover:text-[#2C1E16]'
                      }`}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E5D52]">
                <span>Subtotal ({totalCartQty} item)</span>
                <span className="font-mono-num text-[#2C1E16]">
                  {formatRupiah(subtotal)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-[#4A6B53]">
                  <span>Diskon ({discountPercent}%)</span>
                  <span className="font-mono-num">
                    -{formatRupiah(discountAmount)}
                  </span>
                </div>
              )}

              {taxPercent > 0 && (
                <div className="flex justify-between text-[#6E5D52]">
                  <span>Pajak PB1 ({taxPercent}%)</span>
                  <span className="font-mono-num text-[#2C1E16]">
                    {formatRupiah(taxAmount)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-[#E6DEC8] flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#2C1E16]">
                  Total Tagihan
                </span>
                <span className="font-mono-num text-xl font-bold text-[#2C1E16]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onOpenPayment}
              className="w-full py-3 px-4 text-sm font-semibold text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              Bayar Sekarang
            </button>
          </div>
        </aside>
      </div>

      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[#E6DEC8] px-4 py-3 flex items-center justify-between gap-4 shadow-md">
          <div>
            <div className="text-xs text-[#6E5D52]">
              {totalCartQty} item · {orderType}
            </div>
            <div className="font-mono-num text-base font-bold text-[#2C1E16]">
              {formatRupiah(totalAmount)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scrollToTicket}
              className="px-3.5 py-2 text-xs font-medium text-[#2C1E16] bg-[#F3EDE4] rounded-lg cursor-pointer"
            >
              Lihat Tiket
            </button>
            <button
              type="button"
              onClick={onOpenPayment}
              className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#2C1E16] rounded-lg cursor-pointer"
            >
              Bayar
            </button>
          </div>
        </div>
      )}

      {variantTarget && (
        <VariantModal
          item={variantTarget}
          onClose={() => setVariantTarget(null)}
          onConfirm={(item, temp, note) => onAddToCart(item, temp, note)}
        />
      )}
    </div>
  );
};
