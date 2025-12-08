import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Buyer, Sale, InventoryItem, Accessory, CashierUser } from "../types/pos";

interface POSState {
  buyers: Buyer[];
  sales: Sale[];
  inventory: InventoryItem[];
  accessories: Accessory[];
  cashiers: CashierUser[];
  adminPassword: string;
  currentCashier: CashierUser | null;

  // Buyer actions
  addBuyer: (buyer: Buyer) => void;
  updateBuyer: (id: string, updates: Partial<Buyer>) => void;
  deleteBuyer: (id: string) => void;
  getBuyerById: (id: string) => Buyer | undefined;

  // Sale actions
  addSale: (sale: Sale) => void;
  updateSale: (id: string, updates: Partial<Sale>) => void;
  deleteSale: (id: string) => void;
  getSalesByBuyerId: (buyerId: string) => Sale[];
  getUnpaidSales: () => Sale[];
  getSalesByCashierId: (cashierId: string) => Sale[];

  // Inventory actions
  addInventoryItem: (item: InventoryItem) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  getInventoryItem: (model: string, storage: string, color: string, condition: string) => InventoryItem | undefined;
  decreaseInventory: (model: string, storage: string, color: string, condition: string) => void;

  // Accessory actions
  addAccessory: (accessory: Accessory) => void;
  updateAccessory: (id: string, updates: Partial<Accessory>) => void;
  deleteAccessory: (id: string) => void;

  // Cashier actions
  addCashier: (cashier: CashierUser) => void;
  updateCashier: (id: string, updates: Partial<CashierUser>) => void;
  deleteCashier: (id: string) => void;
  verifyCashier: (username: string, password: string) => CashierUser | null;
  setCurrentCashier: (cashier: CashierUser | null) => void;

  // Admin
  verifyAdminPassword: (password: string) => boolean;
  setAdminPassword: (password: string) => void;

  // Stats
  getTodaysSales: () => Sale[];
  getTotalRevenue: () => number;
  getTodaysRevenue: () => number;
}

export const usePOSStore = create<POSState>()(
  persist(
    (set, get) => ({
      buyers: [],
      sales: [],
      inventory: [],
      accessories: [],
      cashiers: [],
      adminPassword: "admin123",
      currentCashier: null,

      // Buyer actions
      addBuyer: (buyer) => set((state) => ({
        buyers: [buyer, ...state.buyers]
      })),

      updateBuyer: (id, updates) => set((state) => ({
        buyers: state.buyers.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      })),

      deleteBuyer: (id) => set((state) => ({
        buyers: state.buyers.filter((b) => b.id !== id),
      })),

      getBuyerById: (id) => get().buyers.find((b) => b.id === id),

      // Sale actions
      addSale: (sale) => set((state) => ({
        sales: [sale, ...state.sales]
      })),

      updateSale: (id, updates) => set((state) => ({
        sales: state.sales.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      })),

      deleteSale: (id) => set((state) => ({
        sales: state.sales.filter((s) => s.id !== id),
      })),

      getSalesByBuyerId: (buyerId) =>
        get().sales.filter((s) => s.buyerId === buyerId),

      getUnpaidSales: () =>
        get().sales.filter((s) => s.paymentStatus === "unpaid" || s.paymentStatus === "partial"),

      getSalesByCashierId: (cashierId) =>
        get().sales.filter((s) => s.cashierId === cashierId),

      // Inventory actions
      addInventoryItem: (item) => set((state) => ({
        inventory: [item, ...state.inventory]
      })),

      updateInventoryItem: (id, updates) => set((state) => ({
        inventory: state.inventory.map((i) =>
          i.id === id ? { ...i, ...updates, lastUpdated: new Date().toISOString() } : i
        ),
      })),

      deleteInventoryItem: (id) => set((state) => ({
        inventory: state.inventory.filter((i) => i.id !== id),
      })),

      getInventoryItem: (model, storage, color, condition) =>
        get().inventory.find(
          (i) =>
            i.model === model &&
            i.storage === storage &&
            i.color === color &&
            i.condition === condition
        ),

      decreaseInventory: (model, storage, color, condition) => {
        const item = get().getInventoryItem(model, storage, color, condition);
        if (item && item.quantity > 0) {
          get().updateInventoryItem(item.id, { quantity: item.quantity - 1 });
        }
      },

      // Accessory actions
      addAccessory: (accessory) => set((state) => ({
        accessories: [accessory, ...state.accessories]
      })),

      updateAccessory: (id, updates) => set((state) => ({
        accessories: state.accessories.map((a) =>
          a.id === id ? { ...a, ...updates, lastUpdated: new Date().toISOString() } : a
        ),
      })),

      deleteAccessory: (id) => set((state) => ({
        accessories: state.accessories.filter((a) => a.id !== id),
      })),

      // Cashier actions
      addCashier: (cashier) => set((state) => ({
        cashiers: [cashier, ...state.cashiers]
      })),

      updateCashier: (id, updates) => set((state) => ({
        cashiers: state.cashiers.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),

      deleteCashier: (id) => set((state) => ({
        cashiers: state.cashiers.filter((c) => c.id !== id),
      })),

      verifyCashier: (username, password) => {
        const cashier = get().cashiers.find(
          (c) => c.username === username && c.password === password && c.isActive
        );
        return cashier || null;
      },

      setCurrentCashier: (cashier) => set({ currentCashier: cashier }),

      // Admin
      verifyAdminPassword: (password) => password === get().adminPassword,

      setAdminPassword: (password) => set({ adminPassword: password }),

      // Stats
      getTodaysSales: () => {
        const today = new Date().toISOString().split("T")[0];
        return get().sales.filter((s) => s.saleDate === today);
      },

      getTotalRevenue: () =>
        get().sales.reduce((acc, s) => acc + (s.totalAmount || s.price), 0),

      getTodaysRevenue: () => {
        const today = new Date().toISOString().split("T")[0];
        return get().sales
          .filter((s) => s.saleDate === today)
          .reduce((acc, s) => acc + (s.totalAmount || s.price), 0);
      },
    }),
    {
      name: "pos-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        buyers: state.buyers,
        sales: state.sales,
        inventory: state.inventory,
        accessories: state.accessories,
        cashiers: state.cashiers,
        adminPassword: state.adminPassword,
      }),
    }
  )
);
