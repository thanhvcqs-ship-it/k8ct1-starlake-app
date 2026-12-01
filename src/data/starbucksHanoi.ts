export type CupSize = "Tall" | "Grande" | "Venti";

export interface StarbucksHanoiItem {
  id: string;
  name: string;
  category: "Coffee & Espresso" | "Frappuccino" | "Tea & Refreshers" | "Bakery";
  basePriceVnd: number;
  hasSize: boolean;
}

export const STARBUCKS_HANOI_MENU: StarbucksHanoiItem[] = [
  { id: "sb-americano", name: "Caffè Americano", category: "Coffee & Espresso", basePriceVnd: 65000, hasSize: true },
  { id: "sb-latte", name: "Caffè Latte", category: "Coffee & Espresso", basePriceVnd: 75000, hasSize: true },
  { id: "sb-cappuccino", name: "Cappuccino", category: "Coffee & Espresso", basePriceVnd: 75000, hasSize: true },
  { id: "sb-macchiato", name: "Caramel Macchiato", category: "Coffee & Espresso", basePriceVnd: 85000, hasSize: true },
  { id: "sb-cold-brew", name: "Cold Brew Coffee", category: "Coffee & Espresso", basePriceVnd: 75000, hasSize: true },
  { id: "sb-java-chip", name: "Java Chip Frappuccino", category: "Frappuccino", basePriceVnd: 95000, hasSize: true },
  { id: "sb-caramel-frap", name: "Caramel Frappuccino", category: "Frappuccino", basePriceVnd: 90000, hasSize: true },
  { id: "sb-matcha-frap", name: "Green Tea Cream Frappuccino", category: "Frappuccino", basePriceVnd: 95000, hasSize: true },
  { id: "sb-peach-tea", name: "Teavana Peach Tranquility", category: "Tea & Refreshers", basePriceVnd: 80000, hasSize: true },
  { id: "sb-shaken-tea", name: "Iced Shaken Black Tea Lemonade", category: "Tea & Refreshers", basePriceVnd: 75000, hasSize: true },
  { id: "sb-croissant", name: "Butter Croissant", category: "Bakery", basePriceVnd: 45000, hasSize: false },
  { id: "sb-choc-croissant", name: "Chocolate Croissant", category: "Bakery", basePriceVnd: 50000, hasSize: false },
];

export const SIZE_ADD_VND: Record<CupSize, number> = {
  Tall: 0,
  Grande: 10000,
  Venti: 20000,
};

export function calcItemPriceVnd(item: StarbucksHanoiItem, size: CupSize): number {
  const base = Math.round(item.basePriceVnd);
  if (!item.hasSize) return base;
  return base + (SIZE_ADD_VND[size] ?? 0);
}
