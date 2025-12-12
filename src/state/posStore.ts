import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MMKV } from "react-native-mmkv";
import { Buyer, Sale, InventoryItem, Accessory, CashierUser } from "../types/pos";
import { secureStorage } from "../utils/secureStorage";

// Initialize MMKV storage instance
const storage = new MMKV();

// Create Zustand storage adapter for MMKV
const mmkvStorage = {
  setItem: (name: string, value: string) => {
    return storage.set(name, value);
  },
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  removeItem: (name: string) => {
    return storage.delete(name);
  },
};

export interface PendingCartItem {
  item: InventoryItem;
  quantity: number;
}

interface POSState {
  buyers: Buyer[];
  sales: Sale[];
  inventory: InventoryItem[];
  accessories: Accessory[];
  cashiers: CashierUser[];
  adminPassword: string;
  appStoreName: string;
  currentCashier: CashierUser | null;
  currency: "USD" | "GHS";
  pendingCartItem: InventoryItem | null;
  pendingCartItems: PendingCartItem[];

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
  verifyCashier: (username: string, password: string) => Promise<CashierUser | null>;
  setCurrentCashier: (cashier: CashierUser | null) => void;

  // Admin
  verifyAdminPassword: (password: string) => Promise<boolean>;
  changeAdminPassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  initializeAdminPassword: () => Promise<void>;
  setAppStoreName: (name: string) => void;
  setCurrency: (currency: "USD" | "GHS") => void;

  // Cart actions
  setPendingCartItem: (item: InventoryItem | null) => void;
  setPendingCartItems: (items: PendingCartItem[]) => void;
  clearPendingCartItems: () => void;

  // Stats
  getTodaysSales: () => Sale[];
  getTotalRevenue: () => number;
  getTodaysRevenue: () => number;

  // Backup & Restore
  exportBackup: () => string;
  importBackup: (backupData: string) => boolean;

  // Test Data
  populateTestInventory: () => void;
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
      appStoreName: "MY IPHONE SHOP",
      currentCashier: null,
      currency: "USD",
      pendingCartItem: null,
      pendingCartItems: [],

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

      updateInventoryItem: (id, updates) => set((state) => {
        const updatedInventory = state.inventory.map((i) =>
          i.id === id ? { ...i, ...updates, lastUpdated: new Date().toISOString() } : i
        );
        // Auto-delete items with 0 quantity
        return {
          inventory: updatedInventory.filter((i) => i.quantity > 0),
        };
      }),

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

      updateAccessory: (id, updates) => set((state) => {
        const updatedAccessories = state.accessories.map((a) =>
          a.id === id ? { ...a, ...updates, lastUpdated: new Date().toISOString() } : a
        );
        // Auto-delete accessories with 0 quantity
        return {
          accessories: updatedAccessories.filter((a) => a.quantity > 0),
        };
      }),

      deleteAccessory: (id) => set((state) => ({
        accessories: state.accessories.filter((a) => a.id !== id),
      })),

      // Cashier actions
      addCashier: async (cashier) => {
        set((state) => ({
          cashiers: [cashier, ...state.cashiers]
        }));
        // Store password securely
        await secureStorage.setCashierPassword(cashier.username, cashier.password);
      },

      updateCashier: async (id, updates) => {
        set((state) => ({
          cashiers: state.cashiers.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
        // If password is updated, store it securely
        if (updates.password && updates.username) {
          await secureStorage.setCashierPassword(updates.username, updates.password);
        }
      },

      deleteCashier: async (id) => {
        const cashier = get().cashiers.find((c) => c.id === id);
        if (cashier) {
          await secureStorage.deleteCashierPassword(cashier.username);
        }
        set((state) => ({
          cashiers: state.cashiers.filter((c) => c.id !== id),
        }));
      },

      verifyCashier: async (username, password) => {
        const isPasswordValid = await secureStorage.verifyCashierPassword(username, password);
        if (!isPasswordValid) return null;

        const cashier = get().cashiers.find(
          (c) => c.username === username && c.isActive
        );
        return cashier || null;
      },

      setCurrentCashier: (cashier) => set({ currentCashier: cashier }),

      // Admin
      verifyAdminPassword: async (password) => {
        const storedPassword = await secureStorage.getAdminPassword();
        // Fallback to in-memory password if not in secure storage (first time migration)
        if (!storedPassword) {
          return password === get().adminPassword;
        }
        return password === storedPassword;
      },

      changeAdminPassword: async (oldPassword, newPassword) => {
        const isValid = await get().verifyAdminPassword(oldPassword);
        if (isValid) {
          await secureStorage.setAdminPassword(newPassword);
          set({ adminPassword: newPassword });
          return true;
        }
        return false;
      },

      initializeAdminPassword: async () => {
        const storedPassword = await secureStorage.getAdminPassword();
        if (!storedPassword) {
          // Migrate existing password to secure storage
          const currentPassword = get().adminPassword;
          await secureStorage.setAdminPassword(currentPassword);
        }
      },

      setAppStoreName: (name) => set({ appStoreName: name }),

      setCurrency: (currency) => set({ currency }),

      // Cart actions
      setPendingCartItem: (item) => set({ pendingCartItem: item }),
      setPendingCartItems: (items) => set({ pendingCartItems: items }),
      clearPendingCartItems: () => set({ pendingCartItems: [] }),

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

      // Backup & Restore
      exportBackup: () => {
        const state = get();
        const backupData = {
          buyers: state.buyers,
          sales: state.sales,
          inventory: state.inventory,
          accessories: state.accessories,
          cashiers: state.cashiers.map((c) => ({ ...c, password: "" })), // Don't export passwords
          appStoreName: state.appStoreName,
          currency: state.currency,
          exportDate: new Date().toISOString(),
          version: "1.1.0",
        };
        return JSON.stringify(backupData, null, 2);
      },

      importBackup: (backupData: string) => {
        try {
          const data = JSON.parse(backupData);

          // Validate backup data structure
          if (!data.buyers || !data.sales || !data.inventory) {
            return false;
          }

          // Import data (excluding passwords for security)
          set({
            buyers: data.buyers || [],
            sales: data.sales || [],
            inventory: data.inventory || [],
            accessories: data.accessories || [],
            appStoreName: data.appStoreName || "MY IPHONE SHOP",
            currency: data.currency || "USD",
          });

          return true;
        } catch (error) {
          console.error("Error importing backup:", error);
          return false;
        }
      },

      // Test Data
      populateTestInventory: () => {
        const { iPhoneModels } = require("../types/pos");
        const conditions: Array<"New" | "Refurbished" | "Used"> = ["New", "Refurbished", "Used"];
        const now = new Date().toISOString();
        const testInventory: InventoryItem[] = [];

        // Generate inventory for all iPhone models
        iPhoneModels.forEach((template: { model: string; storageOptions: string[]; colorOptions: string[] }) => {
          template.storageOptions.forEach((storage: string) => {
            template.colorOptions.forEach((color: string) => {
              conditions.forEach((condition) => {
                // Price calculation based on model and storage
                let basePrice = 500;
                if (template.model.includes("17 Pro Max")) basePrice = 1200;
                else if (template.model.includes("17 Pro")) basePrice = 1000;
                else if (template.model.includes("17")) basePrice = 800;
                else if (template.model.includes("16 Pro Max")) basePrice = 1100;
                else if (template.model.includes("16 Pro")) basePrice = 900;
                else if (template.model.includes("16")) basePrice = 700;
                else if (template.model.includes("15 Pro Max")) basePrice = 1000;
                else if (template.model.includes("15 Pro")) basePrice = 850;
                else if (template.model.includes("15")) basePrice = 650;
                else if (template.model.includes("14")) basePrice = 600;
                else if (template.model.includes("13")) basePrice = 500;
                else if (template.model.includes("SE")) basePrice = 400;

                // Storage multiplier
                if (storage === "2TB") basePrice += 400;
                else if (storage === "1TB") basePrice += 300;
                else if (storage === "512GB") basePrice += 200;
                else if (storage === "256GB") basePrice += 100;

                // Condition multiplier
                if (condition === "Refurbished") basePrice *= 0.85;
                else if (condition === "Used") basePrice *= 0.7;

                testInventory.push({
                  id: `${template.model}-${storage}-${color}-${condition}`.replace(/\s+/g, "-"),
                  model: template.model,
                  storage,
                  color,
                  condition,
                  quantity: 10,
                  price: Math.round(basePrice),
                  lastUpdated: now,
                });
              });
            });
          });
        });

        // Add test accessories
        const testAccessories: Accessory[] = [
          { id: "acc-1", name: "iPhone Case - Clear", price: 25, quantity: 50, lastUpdated: now },
          { id: "acc-2", name: "iPhone Case - Leather", price: 45, quantity: 30, lastUpdated: now },
          { id: "acc-3", name: "20W USB-C Charger", price: 30, quantity: 40, lastUpdated: now },
          { id: "acc-4", name: "Lightning Cable", price: 15, quantity: 60, lastUpdated: now },
          { id: "acc-5", name: "USB-C Cable", price: 20, quantity: 50, lastUpdated: now },
          { id: "acc-6", name: "Screen Protector", price: 10, quantity: 100, lastUpdated: now },
          { id: "acc-7", name: "MagSafe Charger", price: 40, quantity: 25, lastUpdated: now },
          { id: "acc-8", name: "AirPods Pro", price: 200, quantity: 20, lastUpdated: now },
          { id: "acc-9", name: "MagSafe Battery Pack", price: 80, quantity: 15, lastUpdated: now },
          { id: "acc-10", name: "Wireless Charging Stand", price: 35, quantity: 30, lastUpdated: now },
        ];

        set({ inventory: testInventory, accessories: testAccessories });
      },
    }),
    {
      name: "pos-storage",
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        buyers: state.buyers,
        sales: state.sales,
        inventory: state.inventory,
        accessories: state.accessories,
        cashiers: state.cashiers,
        adminPassword: state.adminPassword,
        appStoreName: state.appStoreName,
        currentCashier: state.currentCashier,
        currency: state.currency,
      }),
    }
  )
);
