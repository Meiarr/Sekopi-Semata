import React from 'react';
import type { AppMode, CustomerView, StaffView } from '../types/pos';

interface HeaderProps {
  appMode: AppMode;
  staffView: StaffView;
  customerView: CustomerView;
  onNavigateStaff: (view: StaffView) => void;
  onNavigateCustomer: (view: CustomerView) => void;
  onSwitchMode: (targetMode: AppMode) => void;
  pendingOrdersCount: number;
  customerOrdersCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  appMode,
  staffView,
  customerView,
  onNavigateStaff,
  onNavigateCustomer,
  onSwitchMode,
  pendingOrdersCount,
  customerOrdersCount,
}) => {
  const staffNavItems: { id: StaffView; label: string }[] = [
    { id: 'cashier', label: 'Kasir' },
    { id: 'menu', label: 'Kelola Menu' },
    { id: 'history', label: 'Riwayat' },
  ];

  const customerNavItems: { id: CustomerView; label: string }[] = [
    { id: 'menu', label: 'Menu Kedai' },
    { id: 'orders', label: 'Status Pesanan' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E6DEC8]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() =>
            appMode === 'customer'
              ? onNavigateCustomer('menu')
              : onNavigateStaff('cashier')
          }
          className="font-display text-2xl font-bold tracking-tight text-[#2C1E16] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6B53] rounded"
        >
          Sekopi Semata
        </button>

        {/* Zone 2: Mode-Specific Single-Line Navigation Links */}
        {appMode === 'customer' ? (
          <nav
            aria-label="Navigasi menu pelanggan"
            className="flex items-center gap-6 sm:gap-8"
          >
            {customerNavItems.map((item) => {
              const isActive = customerView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateCustomer(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6B53] rounded ${
                    isActive
                      ? 'text-[#2C1E16] font-semibold'
                      : 'text-[#6E5D52] hover:text-[#2C1E16]'
                  }`}
                >
                  {item.label}
                  {item.id === 'orders' && customerOrdersCount > 0 && (
                    <span className="ml-1.5 font-mono-num text-xs text-[#4A6B53]">
                      ({customerOrdersCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-[#4A6B53]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        ) : (
          <nav
            aria-label="Navigasi menu pegawai"
            className="flex items-center gap-6 sm:gap-8"
          >
            {staffNavItems.map((item) => {
              const isActive = staffView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateStaff(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6B53] rounded ${
                    isActive
                      ? 'text-[#2C1E16] font-semibold'
                      : 'text-[#6E5D52] hover:text-[#2C1E16]'
                  }`}
                >
                  {item.label}
                  {item.id === 'cashier' && pendingOrdersCount > 0 && (
                    <span className="ml-1.5 font-mono-num text-xs text-[#4A6B53]">
                      ({pendingOrdersCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-[#4A6B53]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: 1 Primary Action (Role/Mode Switch) */}
        <div className="flex items-center shrink-0">
          {appMode === 'customer' ? (
            <button
              type="button"
              onClick={() => onSwitchMode('staff')}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#2C1E16] bg-[#F3EDE4] hover:bg-[#E6DEC8] border border-[#E6DEC8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B53]"
            >
              Mode Pegawai
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchMode('customer')}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] bg-[#2C1E16] hover:bg-[#3F2C21] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B53]"
            >
              Menu Pelanggan
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
