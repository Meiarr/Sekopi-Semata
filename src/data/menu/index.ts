import espressoData from './espresso.json';
import nonCoffeeData from './non-coffee.json';
import pastryData from './pastry.json';
import signatureData from './signature.json';
import staffData from './staff.json';
import type {
  MenuAudience,
  MenuCategory,
  MenuImageKey,
  MenuItem,
  RawFileMenuItem,
} from '../../types/pos';

export const MIN_MENU_PRICE = 10000;
export const MAX_MENU_PRICE = 50000;

export const MENU_IMAGES: Record<MenuImageKey, string> = {
  americano_espresso: '/src/assets/images/menu_americano_espresso_1795477627593.jpg',
  iced_aren_latte: '/src/assets/images/menu_iced_aren_latte_1795477627151.jpg',
  hot_cappuccino: '/src/assets/images/menu_hot_cappuccino_1795477627251.jpg',
  iced_matcha: '/src/assets/images/menu_iced_matcha_1795477628124.jpg',
  chocolate_berry: '/src/assets/images/menu_chocolate_berry_1795477628776.jpg',
  butter_croissant: '/src/assets/images/menu_butter_croissant_1795477628604.jpg',
};

export const CATEGORY_LABELS: Record<MenuCategory | 'all', string> = {
  all: 'Semua Menu',
  espresso: 'Espresso & Kopi',
  signature: 'Signature & Susu',
  'non-coffee': 'Non-Kopi & Teh',
  pastry: 'Pastry & Roti',
  staff: 'Khusus Pegawai',
};

export const CATEGORY_SHORT_LABELS: Record<MenuCategory, string> = {
  espresso: 'Espresso',
  signature: 'Signature',
  'non-coffee': 'Non-Kopi',
  pastry: 'Pastry',
  staff: 'Menu Pegawai',
};

function clampMenuPrice(price: number): number {
  return Math.min(MAX_MENU_PRICE, Math.max(MIN_MENU_PRICE, Math.round(price)));
}

function hydrateFileMenu(
  items: RawFileMenuItem[],
  sourceFile: string,
  defaultAudience: MenuAudience = 'public',
): MenuItem[] {
  return items.map((item) => ({
    ...item,
    audience: item.audience ?? defaultAudience,
    price: clampMenuPrice(item.price),
    imageUrl: MENU_IMAGES[item.imageKey] ?? MENU_IMAGES.hot_cappuccino,
    stock: item.initialStock,
    isAvailable: item.initialStock > 0,
    source: 'file' as const,
    sourceFile,
  }));
}

export const FILE_MENU_CATALOG: MenuItem[] = [
  ...hydrateFileMenu(espressoData as RawFileMenuItem[], 'espresso.json', 'public'),
  ...hydrateFileMenu(signatureData as RawFileMenuItem[], 'signature.json', 'public'),
  ...hydrateFileMenu(nonCoffeeData as RawFileMenuItem[], 'non-coffee.json', 'public'),
  ...hydrateFileMenu(pastryData as RawFileMenuItem[], 'pastry.json', 'public'),
  ...hydrateFileMenu(staffData as RawFileMenuItem[], 'staff.json', 'staff'),
];
