import { useState } from 'react';
import { CustomerMenuView } from './components/CustomerMenuView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { MenuManagerView } from './components/MenuManagerView';
import { PaymentModal } from './components/PaymentModal';
import { PosCashierView } from './components/PosCashierView';
import { PrintableReceipt } from './components/PrintableReceipt';
import { ReceiptModal } from './components/ReceiptModal';
import { StaffPinModal } from './components/StaffPinModal';
import { usePosStore } from './hooks/usePosStore';
import type {
  AppMode,
  CustomerView,
  PaymentMethod,
  StaffView,
  Transaction,
} from './types/pos';

export default function App() {
  const store = usePosStore();
  const [appMode, setAppMode] = useState<AppMode>('staff');
  const [staffView, setStaffView] = useState<StaffView>('cashier');
  const [customerView, setCustomerView] = useState<CustomerView>('menu');
  const [showPinModal, setShowPinModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [receiptFromHistory, setReceiptFromHistory] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleSwitchMode = (targetMode: AppMode) => {
    if (targetMode === 'customer') {
      setAppMode('customer');
      setCustomerView('menu');
      notify('Beralih ke tampilan Menu Khusus Pelanggan.');
      return;
    }

    if (store.settings.requireStaffPin) {
      setShowPinModal(true);
    } else {
      setAppMode('staff');
      setStaffView('cashier');
      notify('Masuk ke Mode Pegawai / Kasir.');
    }
  };

  const handleConfirmPayment = (
    method: PaymentMethod,
    amountPaid: number,
  ) => {
    const tx = store.completeTransaction(method, amountPaid);
    setShowPaymentModal(false);
    if (tx) {
      setReceiptFromHistory(false);
      setActiveReceipt(tx);
    }
  };

  return (
    <>
      <div id="app-shell" className="min-h-screen bg-[#FAF7F2] text-[#2C1E16]">
        <Header
          appMode={appMode}
          staffView={staffView}
          customerView={customerView}
          onNavigateStaff={setStaffView}
          onNavigateCustomer={setCustomerView}
          onSwitchMode={handleSwitchMode}
          pendingOrdersCount={store.pendingCustomerOrders.length}
          customerOrdersCount={store.pendingCustomerOrders.length}
        />

        <main>
          {appMode === 'customer' ? (
            <CustomerMenuView
              customerView={customerView}
              onChangeView={setCustomerView}
              publicMenuItems={store.publicMenuItems}
              customerCart={store.customerCart}
              custOrderName={store.custOrderName}
              onCustOrderNameChange={store.setCustOrderName}
              custOrderType={store.custOrderType}
              onCustOrderTypeChange={store.setCustOrderType}
              customerSubtotal={store.customerSubtotal}
              customerTotalQty={store.customerTotalQty}
              customerOrders={store.customerOrders}
              onAddToCustomerCart={(item, temp, note) => {
                store.addToCustomerCart(item, temp, note);
                notify(`${item.name} ditambahkan ke pesanan Anda.`);
              }}
              onUpdateCustomerCartQty={store.updateCustomerCartQty}
              onRemoveFromCustomerCart={store.removeFromCustomerCart}
              onClearCustomerCart={store.clearCustomerCart}
              onSubmitOrder={() => {
                const created = store.submitCustomerOrder();
                if (created) {
                  notify(`Pesanan ${created.queueNumber} dikirim ke kasir.`);
                }
                return created;
              }}
            />
          ) : (
            <>
              {staffView === 'cashier' && (
                <PosCashierView
                  menuItems={store.menuItems}
                  cart={store.cart}
                  customerName={store.customerName}
                  onCustomerNameChange={store.setCustomerName}
                  orderType={store.orderType}
                  onOrderTypeChange={store.setOrderType}
                  discountPercent={store.discountPercent}
                  onDiscountPercentChange={store.setDiscountPercent}
                  subtotal={store.subtotal}
                  discountAmount={store.discountAmount}
                  taxPercent={store.taxPercent}
                  taxAmount={store.taxAmount}
                  totalAmount={store.totalAmount}
                  totalCartQty={store.totalCartQty}
                  pendingCustomerOrders={store.pendingCustomerOrders}
                  activeQueueOrderId={store.activeQueueOrderId}
                  onLoadCustomerOrder={(orderId) => {
                    const loaded = store.loadCustomerOrderToCashier(orderId);
                    if (loaded) {
                      notify(
                        `Pesanan ${loaded.queueNumber} dimuat ke tiket kasir.`,
                      );
                    }
                  }}
                  onCancelCustomerOrder={(orderId) => {
                    store.cancelCustomerOrder(orderId);
                    notify('Antrean pesanan dibatalkan.');
                  }}
                  onAddToCart={(item, temp, note) => {
                    store.addToCart(item, temp, note);
                    notify(`${item.name} ditambahkan ke tiket.`);
                  }}
                  onUpdateCartQty={store.updateCartQty}
                  onRemoveFromCart={store.removeFromCart}
                  onClearCart={store.clearCart}
                  onOpenPayment={() => setShowPaymentModal(true)}
                />
              )}

              {staffView === 'menu' && (
                <MenuManagerView
                  menuItems={store.menuItems}
                  settings={store.settings}
                  onToggleAvailability={(id) => {
                    store.toggleMenuAvailability(id);
                    notify('Status ketersediaan menu diperbarui.');
                  }}
                  onUpdateStock={store.updateMenuStock}
                  onUpdateItem={store.updateMenuItem}
                  onAddItem={store.addCustomMenuItem}
                  onDeleteCustomItem={store.deleteCustomMenuItem}
                  onResetToFiles={store.resetMenuToFiles}
                  onUpdateSettings={store.updateSettings}
                  onNotify={notify}
                />
              )}

              {staffView === 'history' && (
                <HistoryView
                  transactions={store.transactions}
                  onViewReceipt={(tx) => {
                    setReceiptFromHistory(true);
                    setActiveReceipt(tx);
                  }}
                  onClearHistory={() => {
                    store.clearTransactions();
                    notify('Riwayat transaksi telah dihapus.');
                  }}
                  onGoToCashier={() => setStaffView('cashier')}
                />
              )}
            </>
          )}
        </main>

        {/* Staff PIN Gate Modal */}
        {showPinModal && (
          <StaffPinModal
            expectedPin={store.settings.staffPin}
            onClose={() => setShowPinModal(false)}
            onSuccess={() => {
              setAppMode('staff');
              setStaffView('cashier');
              notify('Masuk ke Mode Pegawai / Kasir.');
            }}
          />
        )}

        {/* Payment Modal */}
        {showPaymentModal && (
          <PaymentModal
            totalAmount={store.totalAmount}
            settings={store.settings}
            onClose={() => setShowPaymentModal(false)}
            onConfirm={handleConfirmPayment}
          />
        )}

        {/* Receipt Preview Modal */}
        {activeReceipt && (
          <ReceiptModal
            transaction={activeReceipt}
            settings={store.settings}
            onClose={() => setActiveReceipt(null)}
            actionLabel={
              receiptFromHistory ? 'Tutup Struk' : 'Selesai & Pesanan Baru'
            }
          />
        )}

        {/* Quiet Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 bg-[#2C1E16] text-[#FAF7F2] text-xs font-medium rounded-lg shadow-md whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </div>

      {/* Dedicated Printable Thermal Receipt Portal */}
      {activeReceipt && (
        <div id="printable-receipt-root">
          <PrintableReceipt
            transaction={activeReceipt}
            settings={store.settings}
          />
        </div>
      )}
    </>
  );
}
