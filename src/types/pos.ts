export interface Buyer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  model: string;
  storage: string;
  color: string;
  condition: "New" | "Refurbished" | "Used";
  quantity: number;
  price: number;
  lastUpdated: string;
}

export interface Accessory {
  id: string;
  name: string;
  price: number;
  quantity: number;
  lastUpdated: string;
}

export interface CashierUser {
  id: string;
  username: string;
  password: string;
  fullName: string;
  createdAt: string;
  isActive: boolean;
}

export interface CartItem {
  id: string;
  type: "device" | "accessory";
  name: string;
  price: number;
  quantity: number;
  details?: {
    model?: string;
    storage?: string;
    color?: string;
    condition?: string;
    imei?: string;
    imei2?: string;
    serialNumber?: string;
  };
}

export interface Payment {
  id: string;
  method: "cash" | "mobile_money";
  amount: number;
  timestamp: string;
}

export interface Sale {
  id: string;
  buyerId: string;
  buyerName: string;
  deviceModel: string;
  imei: string;
  imei2?: string;
  serialNumber?: string;
  color: string;
  storage: string;
  condition: "New" | "Refurbished" | "Used";
  price: number;
  saleDate: string;
  saleTime: string;
  notes?: string;
  // New fields for cashier system
  cashierId?: string;
  cashierName?: string;
  items?: CartItem[];
  totalAmount?: number;
  payments?: Payment[];
  amountPaid?: number;
  amountDue?: number;
  paymentStatus?: "paid" | "unpaid" | "partial";
}

export interface DeviceTemplate {
  model: string;
  storageOptions: string[];
  colorOptions: string[];
}

export const iPhoneModels: DeviceTemplate[] = [
  {
    model: "iPhone 17 Pro Max",
    storageOptions: ["256GB", "512GB", "1TB", "2TB"],
    colorOptions: ["Desert Titanium", "Midnight Black", "Arctic Blue", "Rose Gold", "Natural Titanium"],
  },
  {
    model: "iPhone 17 Pro",
    storageOptions: ["128GB", "256GB", "512GB", "1TB"],
    colorOptions: ["Desert Titanium", "Midnight Black", "Arctic Blue", "Rose Gold", "Natural Titanium"],
  },
  {
    model: "iPhone 17",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "White", "Blue", "Pink", "Green", "Yellow"],
  },
  {
    model: "iPhone 17 Air",
    storageOptions: ["256GB", "512GB"],
    colorOptions: ["Starlight", "Midnight", "Blue", "Coral"],
  },
  {
    model: "iPhone 16 Pro Max",
    storageOptions: ["256GB", "512GB", "1TB"],
    colorOptions: ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
  },
  {
    model: "iPhone 16 Pro",
    storageOptions: ["128GB", "256GB", "512GB", "1TB"],
    colorOptions: ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
  },
  {
    model: "iPhone 16 Plus",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "White", "Pink", "Teal", "Ultramarine"],
  },
  {
    model: "iPhone 16",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "White", "Pink", "Teal", "Ultramarine"],
  },
  {
    model: "iPhone 15 Pro Max",
    storageOptions: ["256GB", "512GB", "1TB"],
    colorOptions: ["Black Titanium", "White Titanium", "Natural Titanium", "Blue Titanium"],
  },
  {
    model: "iPhone 15 Pro",
    storageOptions: ["128GB", "256GB", "512GB", "1TB"],
    colorOptions: ["Black Titanium", "White Titanium", "Natural Titanium", "Blue Titanium"],
  },
  {
    model: "iPhone 15 Plus",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "Blue", "Green", "Yellow", "Pink"],
  },
  {
    model: "iPhone 15",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "Blue", "Green", "Yellow", "Pink"],
  },
  {
    model: "iPhone 14 Pro Max",
    storageOptions: ["128GB", "256GB", "512GB", "1TB"],
    colorOptions: ["Space Black", "Silver", "Gold", "Deep Purple"],
  },
  {
    model: "iPhone 14 Pro",
    storageOptions: ["128GB", "256GB", "512GB", "1TB"],
    colorOptions: ["Space Black", "Silver", "Gold", "Deep Purple"],
  },
  {
    model: "iPhone 14 Plus",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Midnight", "Starlight", "Blue", "Purple", "Yellow", "Red"],
  },
  {
    model: "iPhone 14",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Midnight", "Starlight", "Blue", "Purple", "Yellow", "Red"],
  },
  {
    model: "iPhone 13",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Midnight", "Starlight", "Blue", "Pink", "Green", "Red"],
  },
  {
    model: "iPhone SE (3rd Gen)",
    storageOptions: ["64GB", "128GB", "256GB"],
    colorOptions: ["Midnight", "Starlight", "Red"],
  },
];
