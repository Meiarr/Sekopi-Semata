export type MenuCategory =
  | 'espresso'
  | 'signature'
  | 'non-coffee'
  | 'pastry'
  | 'staff';

export type MenuAudience = 'public' | 'staff';

export type AppMode = 'customer' | 'staff';

export type TemperatureOption = 'Hot' | 'Ice' | 'Regular';

export type OrderType = 'Dine In' | 'Take Away';

export type PaymentMethod = 'cash' | 'qris';

export type MenuImageKey =
  | 'americano_espresso'
  | 'iced_aren_latte'
  | 'hot_cappuccino'
  | 'iced_matcha'
  | 'chocolate_berry'
  | 'butter_croissant';

export interface RawFileMenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  imageKey: MenuImageKey;
  supportsTemp: boolean;
  defaultTemp: TemperatureOption;
  initialStock: number;
  audience?: MenuAudience;
}

export interface MenuItem extends RawFileMenuItem {
  audience: MenuAudience;
  imageUrl: string;
  stock: number;
  isAvailable: boolean;
  source: 'file' | 'custom';
  sourceFile: string;
}

export interface MenuOverride {
  price?: number;
  stock?: number;
  isAvailable?: boolean;
  name?: string;
  description?: string;
  category?: MenuCategory;
  audience?: MenuAudience;
  supportsTemp?: boolean;
  defaultTemp?: TemperatureOption;
}

export interface CartItem {
  cartItemId: string;
  menuId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  temperature: TemperatureOption;
  note: string;
}

export type CustomerOrderStatus = 'pending' | 'completed' | 'cancelled';

export interface CustomerOrder {
  id: string;
  queueNumber: string;
  createdAt: string;
  customerName: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  status: CustomerOrderStatus;
}

export interface Transaction {
  id: string;
  receiptNumber: string;
  timestamp: string;
  customerName: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  changeAmount: number;
}

export interface PosSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  receiptFooter: string;
  taxEnabled: boolean;
  qrisMerchantName: string;
  qrisNmid: string;
  staffPin: string;
  requireStaffPin: boolean;
}

export type StaffView = 'cashier' | 'menu' | 'history';
export type CustomerView = 'menu' | 'orders';
