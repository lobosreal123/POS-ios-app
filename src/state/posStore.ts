import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Buyer, Sale } from "../types/pos";

interface POSState {
  buyers: Buyer[];
  sales: Sale[];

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
