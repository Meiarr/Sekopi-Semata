import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FILE_MENU_CATALOG,
  MAX_MENU_PRICE,
  MENU_IMAGES,
  MIN_MENU_PRICE,
} from '../data/menu';
import type {
  CartItem,
  CustomerOrder,
  MenuAudience,
  MenuCategory,
  MenuImageKey,
  MenuItem,
  MenuOverride,
  OrderType,
  PaymentMethod,
  PosSettings,
  TemperatureOption,
  Transaction,
} from '../types/pos';
import { generateReceiptNumber, isSameLocalDay } from '../utils/format';

const STORAGE_KEYS = {
  overrides: 'meiar_cf_menu_overrides_v1',
  customMenus: 'meiar_cf_custom_menus_v1',
  transactions: 'meiar_cf_transactions_v1',
  customerOrders: 'meiar_cf_customer_orders_v1',
  settings: 'meiar_cf_settings_v1',
};

const DEFAULT_SETTINGS: PosSettings = {
  storeName: 'Sekopi Semata',
  storeAddress: 'Jl. Kemang Artisanal No. 18, Jakarta Selatan',
  storePhone: '0812-8890-4410',
  receiptFooter: 'Terima kasih telah singgah di Sekopi Semata. Selamat menikmati.',
  taxEnabled: false,
  qrisMerchantName: 'SEKOPI SEMATA COFFEE UMKM',
  qrisNmid: 'ID1026049811203',
  staffPin: '1234',
  requireStaffPin: true,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface CustomMenuInput {
  name: string;
  category: MenuCategory;
  audience: MenuAudience;
  price: number;
  description: string;
  imageKey: MenuImageKey;
  supportsTemp: boolean;
  defaultTemp: TemperatureOption;
  stock: number;
}

function addItemToCartList(
  prev: CartItem[],
  item: MenuItem,
  temperature: TemperatureOption,
  note: string,
): CartItem[] {
  if (!item.isAvailable || item.stock <= 0) return prev;
  const cleanNote = note.trim();
  const cartKey = `${item.id}::${temperature}::${cleanNote.toLowerCase()}`;

  const currentQtyForMenu = prev
    .filter((c) => c.menuId === item.id)
    .reduce((sum, c) => sum + c.quantity, 0);
  if (currentQtyForMenu >= item.stock) {
    return prev;
  }

  const existingIndex = prev.findIndex((c) => c.cartItemId === cartKey);
  if (existingIndex >= 0) {
    return prev.map((c, idx) =>
      idx === existingIndex ? { ...c, quantity: c.quantity + 1 } : c,
    );
  }

  return [
    ...prev,
    {
      cartItemId: cartKey,
      menuId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: 1,
      temperature,
      note: cleanNote,
    },
  ];
}

function updateItemQtyInCartList(
  prev: CartItem[],
  menuItems: MenuItem[],
  cartItemId: string,
  delta: number,
): CartItem[] {
  const target = prev.find((c) => c.cartItemId === cartItemId);
  if (!target) return prev;
  const menu = menuItems.find((m) => m.id === target.menuId);
  const nextQty = target.quantity + delta;
  if (nextQty <= 0) {
    return prev.filter((c) => c.cartItemId !== cartItemId);
  }
  if (delta > 0 && menu) {
    const totalMenuInCart = prev
      .filter((c) => c.menuId === target.menuId)
      .reduce((sum, c) => sum + c.quantity, 0);
    if (totalMenuInCart >= menu.stock) {
      return prev;
    }
  }
  return prev.map((c) =>
    c.cartItemId === cartItemId ? { ...c, quantity: nextQty } : c,
  );
}

export function usePosStore() {
  const [overrides, setOverrides] = useState<Record<string, MenuOverride>>(() =>
    safeReadJson<Record<string, MenuOverride>>(STORAGE_KEYS.overrides, {}),
  );
  const [customMenus, setCustomMenus] = useState<MenuItem[]>(() =>
    safeReadJson<MenuItem[]>(STORAGE_KEYS.customMenus, []),
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    safeReadJson<Transaction[]>(STORAGE_KEYS.transactions, []),
  );
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>(() =>
    safeReadJson<CustomerOrder[]>(STORAGE_KEYS.customerOrders, []),
  );
  const [settings, setSettings] = useState<PosSettings>(() => {
    const saved = safeReadJson<Partial<PosSettings>>(STORAGE_KEYS.settings, {});
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      storeName:
        !saved.storeName || saved.storeName === 'MeiarCF'
          ? DEFAULT_SETTINGS.storeName
          : saved.storeName,
      receiptFooter:
        !saved.receiptFooter ||
        saved.receiptFooter ===
          'Terima kasih telah singgah di MeiarCF. Selamat menikmati.'
          ? DEFAULT_SETTINGS.receiptFooter
          : saved.receiptFooter,
      qrisMerchantName:
        !saved.qrisMerchantName ||
        saved.qrisMerchantName === 'MEIARCF COFFEE UMKM'
          ? DEFAULT_SETTINGS.qrisMerchantName
          : saved.qrisMerchantName,
    };
  });

  // Staff / Cashier active ticket state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [orderType, setOrderType] = useState<OrderType>('Dine In');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [activeQueueOrderId, setActiveQueueOrderId] = useState<string | null>(
    null,
  );

  // Customer self-order cart state
  const [customerCart, setCustomerCart] = useState<CartItem[]>([]);
  const [custOrderName, setCustOrderName] = useState<string>('');
  const [custOrderType, setCustOrderType] = useState<OrderType>('Dine In');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.overrides, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors
    }
  }, [overrides]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customMenus, JSON.stringify(customMenus));
    } catch {
      // Ignore storage quota errors
    }
  }, [customMenus]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.customerOrders,
        JSON.stringify(customerOrders),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customerOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Merged full menu catalog (for Staff/Cashier)
  const menuItems = useMemo<MenuItem[]>(() => {
    const fileItems = FILE_MENU_CATALOG.map((item) => {
      const patch = overrides[item.id];
      if (!patch) return item;
      const nextStock = patch.stock ?? item.stock;
      const nextAvailable = patch.isAvailable ?? item.isAvailable;
      return {
        ...item,
        ...patch,
        stock: nextStock,
        isAvailable: nextAvailable && nextStock > 0 ? true : nextAvailable,
      };
    });
    return [...fileItems, ...customMenus];
  }, [overrides, customMenus]);

  // Public menu catalog (for Customers — excludes internal staff items)
  const publicMenuItems = useMemo<MenuItem[]>(
    () => menuItems.filter((m) => m.audience === 'public'),
    [menuItems],
  );

  // Staff Cart Totals
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );
  const discountAmount = useMemo(
    () => Math.round((subtotal * discountPercent) / 100),
    [subtotal, discountPercent],
  );
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const taxPercent = settings.taxEnabled ? 10 : 0;
  const taxAmount = useMemo(
    () => Math.round((afterDiscount * taxPercent) / 100),
    [afterDiscount, taxPercent],
  );
  const totalAmount = afterDiscount + taxAmount;
  const totalCartQty = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  // Customer Cart Totals
  const customerSubtotal = useMemo(
    () =>
      customerCart.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    [customerCart],
  );
  const customerTotalQty = useMemo(
    () => customerCart.reduce((sum, item) => sum + item.quantity, 0),
    [customerCart],
  );

  const pendingCustomerOrders = useMemo(
    () => customerOrders.filter((o) => o.status === 'pending'),
    [customerOrders],
  );

  // Staff cart operations
  const addToCart = useCallback(
    (item: MenuItem, temperature: TemperatureOption, note: string = '') => {
      setCart((prev) => addItemToCartList(prev, item, temperature, note));
    },
    [],
  );

  const updateCartQty = useCallback(
    (cartItemId: string, delta: number) => {
      setCart((prev) =>
        updateItemQtyInCartList(prev, menuItems, cartItemId, delta),
      );
    },
    [menuItems],
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCustomerName('');
    setDiscountPercent(0);
    setOrderType('Dine In');
    setActiveQueueOrderId(null);
  }, []);

  // Customer self-order operations
  const addToCustomerCart = useCallback(
    (item: MenuItem, temperature: TemperatureOption, note: string = '') => {
      setCustomerCart((prev) =>
        addItemToCartList(prev, item, temperature, note),
      );
    },
    [],
  );

  const updateCustomerCartQty = useCallback(
    (cartItemId: string, delta: number) => {
      setCustomerCart((prev) =>
        updateItemQtyInCartList(prev, publicMenuItems, cartItemId, delta),
      );
    },
    [publicMenuItems],
  );

  const removeFromCustomerCart = useCallback((cartItemId: string) => {
    setCustomerCart((prev) => prev.filter((c) => c.cartItemId !== cartItemId));
  }, []);

  const clearCustomerCart = useCallback(() => {
    setCustomerCart([]);
    setCustOrderName('');
    setCustOrderType('Dine In');
  }, []);

  const submitCustomerOrder = useCallback((): CustomerOrder | null => {
    if (customerCart.length === 0) return null;
    const todayOrders = customerOrders.filter((o) =>
      isSameLocalDay(o.createdAt),
    ).length;
    const queueNumber = `ANT-${String(todayOrders + 1).padStart(3, '0')}`;

    const newOrder: CustomerOrder = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      queueNumber,
      createdAt: new Date().toISOString(),
      customerName: custOrderName.trim() || 'Pelanggan Meja',
      orderType: custOrderType,
      items: customerCart.map((c) => ({ ...c })),
      subtotal: customerSubtotal,
      status: 'pending',
    };

    setCustomerOrders((prev) => [newOrder, ...prev]);
    clearCustomerCart();
    return newOrder;
  }, [
    customerCart,
    customerOrders,
    custOrderName,
    custOrderType,
    customerSubtotal,
    clearCustomerCart,
  ]);

  const loadCustomerOrderToCashier = useCallback(
    (orderId: string) => {
      const target = customerOrders.find((o) => o.id === orderId);
      if (!target) return null;
      setCart(target.items.map((i) => ({ ...i })));
      setCustomerName(`${target.customerName} (${target.queueNumber})`);
      setOrderType(target.orderType);
      setDiscountPercent(0);
      setActiveQueueOrderId(target.id);
      return target;
    },
    [customerOrders],
  );

  const cancelCustomerOrder = useCallback((orderId: string) => {
    setCustomerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)),
    );
    setActiveQueueOrderId((curr) => (curr === orderId ? null : curr));
  }, []);

  // Complete checkout & decrement stock
  const completeTransaction = useCallback(
    (paymentMethod: PaymentMethod, amountPaid: number): Transaction | null => {
      if (cart.length === 0) return null;
      const safePaid = paymentMethod === 'qris' ? totalAmount : amountPaid;
      if (safePaid < totalAmount) return null;

      const todayCount = transactions.filter((t) =>
        isSameLocalDay(t.timestamp),
      ).length;

      const tx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        receiptNumber: generateReceiptNumber(todayCount),
        timestamp: new Date().toISOString(),
        customerName: customerName.trim() || 'Pelanggan',
        orderType,
        items: cart.map((c) => ({ ...c })),
        subtotal,
        discountPercent,
        discountAmount,
        taxPercent,
        taxAmount,
        totalAmount,
        paymentMethod,
        amountPaid: safePaid,
        changeAmount: Math.max(0, safePaid - totalAmount),
      };

      const qtyByMenu: Record<string, number> = {};
      for (const item of cart) {
        qtyByMenu[item.menuId] = (qtyByMenu[item.menuId] ?? 0) + item.quantity;
      }

      setOverrides((prev) => {
        const next = { ...prev };
        for (const fileItem of FILE_MENU_CATALOG) {
          const sold = qtyByMenu[fileItem.id];
          if (!sold) continue;
          const currentStock = prev[fileItem.id]?.stock ?? fileItem.stock;
          const updatedStock = Math.max(0, currentStock - sold);
          next[fileItem.id] = {
            ...prev[fileItem.id],
            stock: updatedStock,
            isAvailable:
              updatedStock === 0
                ? false
                : (prev[fileItem.id]?.isAvailable ?? fileItem.isAvailable),
          };
        }
        return next;
      });

      setCustomMenus((prev) =>
        prev.map((m) => {
          const sold = qtyByMenu[m.id];
          if (!sold) return m;
          const updatedStock = Math.max(0, m.stock - sold);
          return {
            ...m,
            stock: updatedStock,
            isAvailable: updatedStock === 0 ? false : m.isAvailable,
          };
        }),
      );

      if (activeQueueOrderId) {
        setCustomerOrders((prev) =>
          prev.map((o) =>
            o.id === activeQueueOrderId ? { ...o, status: 'completed' } : o,
          ),
        );
      }

      setTransactions((prev) => [tx, ...prev]);
      clearCart();
      return tx;
    },
    [
      cart,
      totalAmount,
      transactions,
      customerName,
      orderType,
      subtotal,
      discountPercent,
      discountAmount,
      taxPercent,
      taxAmount,
      activeQueueOrderId,
      clearCart,
    ],
  );

  // Menu & stock management operations
  const toggleMenuAvailability = useCallback(
    (id: string) => {
      const target = menuItems.find((m) => m.id === id);
      if (!target) return;
      const nextAvailable = !target.isAvailable;
      const nextStock = nextAvailable && target.stock === 0 ? 10 : target.stock;

      if (target.source === 'file') {
        setOverrides((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            isAvailable: nextAvailable,
            stock: nextStock,
          },
        }));
      } else {
        setCustomMenus((prev) =>
          prev.map((m) =>
            m.id === id
              ? { ...m, isAvailable: nextAvailable, stock: nextStock }
              : m,
          ),
        );
      }
    },
    [menuItems],
  );

  const updateMenuStock = useCallback(
    (id: string, rawStock: number) => {
      const stock = Math.max(0, Math.min(999, Math.round(rawStock)));
      const target = menuItems.find((m) => m.id === id);
      if (!target) return;
      const isAvailable = stock > 0;

      if (target.source === 'file') {
        setOverrides((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            stock,
            isAvailable,
          },
        }));
      } else {
        setCustomMenus((prev) =>
          prev.map((m) => (m.id === id ? { ...m, stock, isAvailable } : m)),
        );
      }
    },
    [menuItems],
  );

  const updateMenuItem = useCallback(
    (id: string, input: CustomMenuInput) => {
      const clampedPrice = Math.min(
        MAX_MENU_PRICE,
        Math.max(MIN_MENU_PRICE, Math.round(input.price)),
      );
      const stock = Math.max(0, Math.min(999, Math.round(input.stock)));
      const target = menuItems.find((m) => m.id === id);
      if (!target) return;

      if (target.source === 'file') {
        setOverrides((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            name: input.name.trim(),
            category: input.category,
            audience: input.audience,
            price: clampedPrice,
            description: input.description.trim(),
            supportsTemp: input.supportsTemp,
            defaultTemp: input.defaultTemp,
            stock,
            isAvailable: stock > 0,
          },
        }));
      } else {
        setCustomMenus((prev) =>
          prev.map((m) =>
            m.id === id
              ? {
                  ...m,
                  name: input.name.trim(),
                  category: input.category,
                  audience: input.audience,
                  price: clampedPrice,
                  description: input.description.trim(),
                  imageKey: input.imageKey,
                  imageUrl: MENU_IMAGES[input.imageKey],
                  supportsTemp: input.supportsTemp,
                  defaultTemp: input.defaultTemp,
                  stock,
                  isAvailable: stock > 0,
                }
              : m,
          ),
        );
      }
    },
    [menuItems],
  );

  const addCustomMenuItem = useCallback((input: CustomMenuInput) => {
    const clampedPrice = Math.min(
      MAX_MENU_PRICE,
      Math.max(MIN_MENU_PRICE, Math.round(input.price)),
    );
    const stock = Math.max(0, Math.min(999, Math.round(input.stock)));
    const newItem: MenuItem = {
      id: `cst-${Date.now().toString(36)}`,
      name: input.name.trim(),
      category: input.category,
      audience: input.audience,
      price: clampedPrice,
      description: input.description.trim() || 'Menu spesial Sekopi Semata.',
      imageKey: input.imageKey,
      imageUrl: MENU_IMAGES[input.imageKey],
      supportsTemp: input.supportsTemp,
      defaultTemp: input.defaultTemp,
      initialStock: stock,
      stock,
      isAvailable: stock > 0,
      source: 'custom',
      sourceFile: 'kustom-kasir',
    };
    setCustomMenus((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const deleteCustomMenuItem = useCallback((id: string) => {
    setCustomMenus((prev) => prev.filter((m) => m.id !== id));
    setCart((prev) => prev.filter((c) => c.menuId !== id));
    setCustomerCart((prev) => prev.filter((c) => c.menuId !== id));
  }, []);

  const resetMenuToFiles = useCallback(() => {
    setOverrides({});
    setCustomMenus([]);
    setCart([]);
    setCustomerCart([]);
  }, []);

  const updateSettings = useCallback((patch: Partial<PosSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearTransactions = useCallback(() => {
    setTransactions([]);
  }, []);

  return {
    menuItems,
    publicMenuItems,
    cart,
    customerName,
    setCustomerName,
    orderType,
    setOrderType,
    discountPercent,
    setDiscountPercent,
    subtotal,
    discountAmount,
    taxPercent,
    taxAmount,
    totalAmount,
    totalCartQty,
    transactions,
    settings,
    customerCart,
    custOrderName,
    setCustOrderName,
    custOrderType,
    setCustOrderType,
    customerSubtotal,
    customerTotalQty,
    customerOrders,
    pendingCustomerOrders,
    activeQueueOrderId,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    addToCustomerCart,
    updateCustomerCartQty,
    removeFromCustomerCart,
    clearCustomerCart,
    submitCustomerOrder,
    loadCustomerOrderToCashier,
    cancelCustomerOrder,
    completeTransaction,
    toggleMenuAvailability,
    updateMenuStock,
    updateMenuItem,
    addCustomMenuItem,
    deleteCustomMenuItem,
    resetMenuToFiles,
    updateSettings,
    clearTransactions,
  };
}
