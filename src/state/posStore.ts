import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Buyer, Sale, InventoryItem } from "../types/pos";

interface POSState {
  buyers: Buyer[];
  sales: Sale[];
  inventory: InventoryItem[];
  adminPassword: string;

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
  getSaleByImei: (imei: string) => Sale | undefined;

  // Inventory actions
  addInventoryItem: (item: InventoryItem) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  getInventoryItem: (model: string, storage: string, color: string, condition: string) => InventoryItem | undefined;
  decreaseInventory: (model: string, storage: string, color: string, condition: string) => void;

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
      adminPassword: "admin123",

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

      getSaleByImei: (imei) =>
        get().sales.find((s) => s.imei === imei || s.imei2 === imei),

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

      // Admin
      verifyAdminPassword: (password) => password === get().adminPassword,

      setAdminPassword: (password) => set({ adminPassword: password }),

      // Stats
      getTodaysSales: () => {
        const today = new Date().toISOString().split("T")[0];
        return get().sales.filter((s) => s.saleDate === today);
      },

      getTotalRevenue: () =>
        get().sales.reduce((acc, s) => acc + s.price, 0),

      getTodaysRevenue: () => {
        const today = new Date().toISOString().split("T")[0];
        return get().sales
          .filter((s) => s.saleDate === today)
          .reduce((acc, s) => acc + s.price, 0);
      },
    }),
    {
      name: "pos-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
