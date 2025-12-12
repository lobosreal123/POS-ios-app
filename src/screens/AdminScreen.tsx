import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Modal,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { usePOSStore } from "../state/posStore";
import { InventoryItem, Accessory, CashierUser, iPhoneModels } from "../types/pos";
import { v4 as uuidv4 } from "uuid";
import { formatCurrency } from "../utils/currency";
import { format } from "date-fns";

type AdminTab = "inventory" | "accessories" | "users" | "custom" | "analytics" | "settings";

export default function AdminScreen() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");
  const [showAddModal, setShowAddModal] = useState(false);

  // ScrollView ref for inventory list
  const inventoryScrollRef = useRef<ScrollView>(null);

  // Admin password confirmation modal
  const [showPasswordConfirmModal, setShowPasswordConfirmModal] = useState(false);
  const [passwordConfirmInput, setPasswordConfirmInput] = useState("");
  const [pendingAction, setPendingAction] = useState<"reset" | "add10" | null>(null);

  const inventory = usePOSStore((s) => s.inventory);
  const accessories = usePOSStore((s) => s.accessories);
  const cashiers = usePOSStore((s) => s.cashiers);
  const currency = usePOSStore((s) => s.currency);
  const appStoreName = usePOSStore((s) => s.appStoreName);
  const sales = usePOSStore((s) => s.sales);
  const verifyAdminPassword = usePOSStore((s) => s.verifyAdminPassword);
  const changeAdminPassword = usePOSStore((s) => s.changeAdminPassword);
  const setAppStoreName = usePOSStore((s) => s.setAppStoreName);
  const addInventoryItem = usePOSStore((s) => s.addInventoryItem);
  const updateInventoryItem = usePOSStore((s) => s.updateInventoryItem);
  const deleteInventoryItem = usePOSStore((s) => s.deleteInventoryItem);
  const addAccessory = usePOSStore((s) => s.addAccessory);
  const updateAccessory = usePOSStore((s) => s.updateAccessory);
  const deleteAccessory = usePOSStore((s) => s.deleteAccessory);
  const addCashier = usePOSStore((s) => s.addCashier);
  const updateCashier = usePOSStore((s) => s.updateCashier);
  const deleteCashier = usePOSStore((s) => s.deleteCashier);
  const populateTestInventory = usePOSStore((s) => s.populateTestInventory);
  const setCurrency = usePOSStore((s) => s.setCurrency);
  const exportBackup = usePOSStore((s) => s.exportBackup);
  const importBackup = usePOSStore((s) => s.importBackup);

  // Inventory form state
  const [selectedModel, setSelectedModel] = useState("");
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [condition, setCondition] = useState<"New" | "Refurbished" | "Used">("New");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  // Accessory form state
  const [accessoryName, setAccessoryName] = useState("");
  const [accessoryPrice, setAccessoryPrice] = useState("");
  const [accessoryQuantity, setAccessoryQuantity] = useState("");

  // User form state
  const [userFullName, setUserFullName] = useState("");
  const [userUsername, setUserUsername] = useState("");
  const [userPassword, setUserPassword] = useState("");

  // Custom item form state
  const [customModel, setCustomModel] = useState("");
  const [customStorage, setCustomStorage] = useState("");
  const [customColor, setCustomColor] = useState("");
  const [customCondition, setCustomCondition] = useState<"New" | "Refurbished" | "Used">("New");
  const [customQuantity, setCustomQuantity] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  // Error modal
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false);
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  // App Name Settings
  const [editingAppName, setEditingAppName] = useState(false);
  const [tempAppName, setTempAppName] = useState("");

  // Password Change Settings
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [oldPasswordInput, setOldPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");

  const selectedDevice = iPhoneModels.find((d) => d.model === selectedModel);

  const showErrorModal = (message: string) => {
    setErrorMessage(message);
    setMessageType("error");
    setShowError(true);
  };

  const showSuccessModal = (message: string) => {
    setErrorMessage(message);
    setMessageType("success");
    setShowError(true);
  };

  const handleLogin = async () => {
    const isValid = await verifyAdminPassword(passwordInput);
    if (isValid) {
      setIsAuthenticated(true);
      setPasswordInput("");
    } else {
      showErrorModal("Incorrect password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  const resetForms = () => {
    setSelectedModel("");
    setSelectedStorage("");
    setSelectedColor("");
    setCondition("New");
    setQuantity("");
    setPrice("");
    setAccessoryName("");
    setAccessoryPrice("");
    setAccessoryQuantity("");
    setUserFullName("");
    setUserUsername("");
    setUserPassword("");
    setCustomModel("");
    setCustomStorage("");
    setCustomColor("");
    setCustomCondition("New");
    setCustomQuantity("");
    setCustomPrice("");
  };

  const handleAddInventory = () => {
    if (!selectedModel || !selectedStorage || !selectedColor) {
      showErrorModal("Please select model, storage, and color");
      return;
    }
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) < 1) {
      showErrorModal("Please enter a valid quantity");
      return;
    }
    if (!price || isNaN(Number(price)) || Number(price) < 1) {
      showErrorModal("Please enter a valid price");
      return;
    }

    const newItem: InventoryItem = {
      id: uuidv4(),
      model: selectedModel,
      storage: selectedStorage,
      color: selectedColor,
      condition,
      quantity: Number(quantity),
      price: Number(price),
      lastUpdated: new Date().toISOString(),
    };

    addInventoryItem(newItem);
    setShowAddModal(false);
    resetForms();
  };

  const handleAddAccessory = () => {
    if (!accessoryName.trim()) {
      showErrorModal("Please enter accessory name");
      return;
    }
    if (!accessoryPrice || isNaN(Number(accessoryPrice)) || Number(accessoryPrice) < 1) {
      showErrorModal("Please enter a valid price");
      return;
    }
    if (!accessoryQuantity || isNaN(Number(accessoryQuantity)) || Number(accessoryQuantity) < 1) {
      showErrorModal("Please enter a valid quantity");
      return;
    }

    const newAccessory: Accessory = {
      id: uuidv4(),
      name: accessoryName.trim(),
      price: Number(accessoryPrice),
      quantity: Number(accessoryQuantity),
      lastUpdated: new Date().toISOString(),
    };

    addAccessory(newAccessory);
    setShowAddModal(false);
    resetForms();
  };

  const handleAddUser = () => {
    if (cashiers.length >= 20) {
      showErrorModal("Maximum 20 cashier users allowed");
      return;
    }
    if (!userFullName.trim()) {
      showErrorModal("Please enter full name");
      return;
    }
    if (!userUsername.trim() || userUsername.length < 3) {
      showErrorModal("Username must be at least 3 characters");
      return;
    }
    if (!userPassword.trim() || userPassword.length < 4) {
      showErrorModal("Password must be at least 4 characters");
      return;
    }
    if (cashiers.some((c) => c.username === userUsername.trim())) {
      showErrorModal("Username already exists");
      return;
    }

    const newUser: CashierUser = {
      id: uuidv4(),
      fullName: userFullName.trim(),
      username: userUsername.trim(),
      password: userPassword.trim(),
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    addCashier(newUser);
    setShowAddModal(false);
    resetForms();
  };

  const handleAddCustomItem = () => {
    if (!customModel.trim()) {
      showErrorModal("Please enter device model name");
      return;
    }
    if (!customStorage.trim()) {
      showErrorModal("Please enter storage capacity");
      return;
    }
    if (!customColor.trim()) {
      showErrorModal("Please enter color");
      return;
    }
    if (!customQuantity || parseInt(customQuantity) < 1) {
      showErrorModal("Please enter valid quantity");
      return;
    }
    if (!customPrice || parseFloat(customPrice) <= 0) {
      showErrorModal("Please enter valid price");
      return;
    }

    const newItem: InventoryItem = {
      id: uuidv4(),
      model: customModel.trim(),
      storage: customStorage.trim(),
      color: customColor.trim(),
      condition: customCondition,
      quantity: parseInt(customQuantity),
      price: parseFloat(customPrice),
      lastUpdated: new Date().toISOString(),
    };

    addInventoryItem(newItem);
    setShowAddModal(false);
    resetForms();
    showSuccessModal("Custom item added successfully!");
  };

  // Render components below

  const getTotalInventoryValue = () => {
    return inventory.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const getTotalAccessoriesValue = () => {
    return accessories.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  // Analytics data
  const getDailyRevenue = () => {
    const dailyData: { [key: string]: number } = {};
    sales
      .filter((s) => s.paymentStatus === "paid")
      .forEach((sale) => {
        const date = sale.saleDate;
        dailyData[date] = (dailyData[date] || 0) + (sale.totalAmount || sale.price || 0);
      });
    return Object.entries(dailyData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-30)
      .map(([date, revenue]) => ({
        date: format(new Date(date), "MMM d"),
        revenue,
      }));
  };

  const getTopSellingDevices = () => {
    const deviceCounts: { [key: string]: number } = {};
    sales.forEach((sale) => {
      if (sale.items && sale.items.length > 0) {
        sale.items.forEach((item) => {
          const key = item.name || item.details?.model || "Unknown";
          deviceCounts[key] = (deviceCounts[key] || 0) + (item.quantity || 1);
        });
      } else {
        const key = sale.deviceModel || "Unknown";
        deviceCounts[key] = (deviceCounts[key] || 0) + 1;
      }
    });
    return Object.entries(deviceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, quantity]) => ({ name, quantity }));
  };

  const getTopCashiers = () => {
    const cashierStats: { [key: string]: { sales: number; revenue: number } } = {};
    sales
      .filter((s) => s.paymentStatus === "paid")
      .forEach((sale) => {
        const cashier = sale.cashierName || "Unknown";
        if (!cashierStats[cashier]) {
          cashierStats[cashier] = { sales: 0, revenue: 0 };
        }
        cashierStats[cashier].sales += 1;
        cashierStats[cashier].revenue += sale.totalAmount || sale.price || 0;
      });
    return Object.entries(cashierStats)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  };

  const getTotalRevenue = () => {
    return sales
      .filter((s) => s.paymentStatus === "paid")
      .reduce((acc, sale) => acc + (sale.totalAmount || sale.price || 0), 0);
  };

  const getTotalSalesCount = () => {
    return sales.filter((s) => s.paymentStatus === "paid").length;
  };

  const handlePopulateTestData = () => {
    if (inventory.length > 0 || accessories.length > 0) {
      showErrorModal("Inventory or accessories already exist. This will replace all data. Clear first if needed.");
      return;
    }
    populateTestInventory();
    showSuccessModal("Test data loaded successfully! Check inventory and accessories tabs.");
  };

  const handleSaveAppName = () => {
    if (!tempAppName.trim()) {
      showErrorModal("App name cannot be empty");
      return;
    }
    setAppStoreName(tempAppName.trim());
    setEditingAppName(false);
    showSuccessModal("App name updated successfully!");
  };

  const handleChangePassword = async () => {
    if (!oldPasswordInput.trim()) {
      showErrorModal("Please enter your current password");
      return;
    }
    if (!newPasswordInput.trim() || newPasswordInput.length < 6) {
      showErrorModal("New password must be at least 6 characters");
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      showErrorModal("New passwords do not match");
      return;
    }

    const success = await changeAdminPassword(oldPasswordInput, newPasswordInput);
    if (success) {
      setShowPasswordChange(false);
      setOldPasswordInput("");
      setNewPasswordInput("");
      setConfirmPasswordInput("");
      showSuccessModal("Password changed successfully!");
    } else {
      showErrorModal("Current password is incorrect");
    }
  };

  // Reset all inventory to zero (with password confirmation)
  const handleResetInventory = () => {
    setPendingAction("reset");
    setShowPasswordConfirmModal(true);
  };

  // Add 10pcs to each inventory item (with password confirmation)
  const handleAdd10ToAll = () => {
    setPendingAction("add10");
    setShowPasswordConfirmModal(true);
  };

  // Backup & Restore handlers
  const handleExportBackup = async () => {
    try {
      const backupData = exportBackup();
      const fileName = `my-iphone-shop-backup-${format(new Date(), "yyyy-MM-dd-HHmmss")}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(filePath, backupData, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(filePath, {
          mimeType: "application/json",
          dialogTitle: "Save Backup to iCloud Drive",
        });
        showSuccessModal("Backup exported successfully! Save to iCloud Drive.");
      } else {
        showErrorModal("Backup created but sharing is not available on this device");
      }
    } catch (error) {
      console.error("Error exporting backup:", error);
      showErrorModal("Failed to export backup");
    }
  };

  const handleImportBackup = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const fileUri = result.assets[0].uri;
      const fileContent = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const success = importBackup(fileContent);

      if (success) {
        showSuccessModal("Backup restored successfully! Your data has been imported.");
      } else {
        showErrorModal("Failed to restore backup. Invalid backup file.");
      }
    } catch (error) {
      console.error("Error importing backup:", error);
      showErrorModal("Failed to import backup");
    }
  };

  // Execute pending action after password confirmation
  const executePendingAction = async () => {
    const isValid = await verifyAdminPassword(passwordConfirmInput);
    if (!isValid) {
      showErrorModal("Incorrect admin password");
      setPasswordConfirmInput("");
      return;
    }

    if (pendingAction === "reset") {
      // Reset all inventory quantities to zero
      inventory.forEach((item) => {
        updateInventoryItem(item.id, { quantity: 0 });
      });
      accessories.forEach((item) => {
        updateAccessory(item.id, { quantity: 0 });
      });
      showSuccessModal("All inventory has been reset to zero!");
    } else if (pendingAction === "add10") {
      // Add 10 to each inventory item
      inventory.forEach((item) => {
        updateInventoryItem(item.id, { quantity: item.quantity + 10 });
      });
      accessories.forEach((item) => {
        updateAccessory(item.id, { quantity: item.quantity + 10 });
      });
      showSuccessModal("Added 10 pieces to all inventory items!");
    }

    setShowPasswordConfirmModal(false);
    setPasswordConfirmInput("");
    setPendingAction(null);
  };

  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-gray-50 justify-center px-5">
        <View className="bg-white rounded-2xl p-6 shadow-sm">
          <View className="w-16 h-16 bg-orange-100 rounded-full items-center justify-center self-center mb-4">
            <Ionicons name="lock-closed" size={32} color="#ea580c" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
            Admin Access
          </Text>
          <Text className="text-gray-500 text-center mb-6">
            Enter password to access admin panel
          </Text>

          <TextInput
            value={passwordInput}
            onChangeText={setPasswordInput}
            placeholder="Enter admin password"
            secureTextEntry
            className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-4"
            placeholderTextColor="#9ca3af"
            autoFocus
            onSubmitEditing={handleLogin}
          />

          <Pressable
            onPress={handleLogin}
            className="bg-orange-600 rounded-xl py-3.5 items-center active:opacity-80"
          >
            <Text className="text-white font-bold text-lg">Login</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-900">
      {/* Header */}
      <View className="px-5 pt-12 pb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-3xl font-bold text-white">Admin Panel</Text>
          <Text className="text-base text-slate-400 mt-1">
            {activeTab === "inventory" ? "Inventory Management" : activeTab === "accessories" ? "Accessories" : activeTab === "custom" ? "Custom Items" : activeTab === "users" ? "Cashier Users" : activeTab === "analytics" ? "Sales Analytics" : "Settings"}
          </Text>
        </View>
        <Pressable
          onPress={handleLogout}
          className="w-11 h-11 bg-red-500/20 rounded-full items-center justify-center active:opacity-80"
        >
          <Ionicons name="log-out-outline" size={22} color="#ef4444" />
        </Pressable>
      </View>

      {/* Tabs */}
      <View className="px-5 mb-3">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2 bg-slate-800/50 rounded-xl p-1">
            <Pressable
              onPress={() => setActiveTab("inventory")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "inventory" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "inventory" ? "text-white" : "text-slate-400"
                }`}
              >
                Inventory
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("accessories")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "accessories" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "accessories" ? "text-white" : "text-slate-400"
                }`}
              >
                Accessories
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("users")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "users" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "users" ? "text-white" : "text-slate-400"
                }`}
              >
                Users ({cashiers.length}/20)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("custom")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "custom" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "custom" ? "text-white" : "text-slate-400"
                }`}
              >
                Custom Items
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("analytics")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "analytics" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "analytics" ? "text-white" : "text-slate-400"
                }`}
              >
                Analytics
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("settings")}
              className={`py-2.5 px-4 rounded-lg items-center ${
                activeTab === "settings" ? "bg-slate-700" : ""
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === "settings" ? "text-white" : "text-slate-400"
                }`}
              >
                Settings
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>

      {/* Stats - Fixed at top */}
      {activeTab === "inventory" && (
        <View className="px-5 mt-4 mb-2">
          <View className="flex-row gap-4">
            <View className="flex-1">
              <LinearGradient
                colors={["#f97316", "#ea580c"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 24, padding: 24, flex: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
              >
                <View className="flex-row items-center justify-between mb-4">
                  <View className="w-16 h-16 bg-white/25 rounded-2xl items-center justify-center">
                    <Ionicons name="cube" size={36} color="white" />
                  </View>
                </View>
                <Text className="text-orange-100 text-base font-semibold">Total Items</Text>
                <Text className="text-white text-5xl font-bold mt-2" numberOfLines={1} adjustsFontSizeToFit>
                  {inventory.reduce((acc, item) => acc + item.quantity, 0)}
                </Text>
                <Text className="text-orange-200/70 text-sm mt-2">
                  {inventory.length} unique products
                </Text>
              </LinearGradient>
            </View>

            <View className="flex-1">
              <LinearGradient
                colors={["#10b981", "#059669"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 24, padding: 24, flex: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
              >
                <View className="flex-row items-center justify-between mb-4">
                  <View className="w-16 h-16 bg-white/25 rounded-2xl items-center justify-center">
                    <Ionicons name="cash" size={36} color="white" />
                  </View>
                </View>
                <Text className="text-green-100 text-base font-semibold">Total Value</Text>
                <Text className="text-white text-5xl font-bold mt-2" numberOfLines={1} adjustsFontSizeToFit>
                  {formatCurrency(getTotalInventoryValue(), currency)}
                </Text>
                <Text className="text-green-200/70 text-sm mt-2">
                  Inventory worth
                </Text>
              </LinearGradient>
            </View>
          </View>

          {/* Test Data Button */}
          {inventory.length === 0 && (
            <View className="mt-3">
              <Pressable
                onPress={handlePopulateTestData}
                className="rounded-2xl overflow-hidden active:opacity-90"
              >
                <LinearGradient
                  colors={["#3b82f6", "#2563eb"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name="flask" size={20} color="white" />
                  <Text className="text-white text-base font-semibold ml-2">
                    Load Test Data (10pcs each device)
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}

          {/* Inventory Actions - Reset & Add 10 */}
          {inventory.length > 0 && (
            <View className="mt-3 flex-row gap-2">
              <Pressable
                onPress={handleResetInventory}
                className="flex-1 rounded-xl overflow-hidden active:opacity-90"
              >
                <LinearGradient
                  colors={["#dc2626", "#b91c1c"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name="refresh" size={18} color="white" />
                  <Text className="text-white font-semibold ml-2">Reset to 0</Text>
                </LinearGradient>
              </Pressable>
              <Pressable
                onPress={handleAdd10ToAll}
                className="flex-1 rounded-xl overflow-hidden active:opacity-90"
              >
                <LinearGradient
                  colors={["#10b981", "#059669"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name="add-circle" size={18} color="white" />
                  <Text className="text-white font-semibold ml-2">Add 10 Each</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* Add Button + Content Section - Scrollable */}
      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={true}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {activeTab === "accessories" && (
          <View className="mt-2">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <LinearGradient
                  colors={["#a855f7", "#9333ea"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 16, padding: 16 }}
                >
                  <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mb-3">
                    <Ionicons name="hardware-chip" size={22} color="white" />
                  </View>
                  <Text className="text-purple-100 text-sm font-medium">Total Items</Text>
                  <Text className="text-white text-2xl font-bold mt-1">
                    {accessories.reduce((acc, item) => acc + item.quantity, 0)}
                  </Text>
                </LinearGradient>
              </View>

              <View className="flex-1">
                <LinearGradient
                  colors={["#3b82f6", "#2563eb"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 16, padding: 16 }}
                >
                  <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mb-3">
                    <Ionicons name="cash" size={22} color="white" />
                  </View>
                  <Text className="text-blue-100 text-sm font-medium">Total Value</Text>
                  <Text className="text-white text-2xl font-bold mt-1">
                    {formatCurrency(getTotalAccessoriesValue(), currency)}
                  </Text>
                </LinearGradient>
              </View>
            </View>
          </View>
        )}

        {/* Add Button */}
        <View className="mt-5">
          <Pressable
            onPress={() => setShowAddModal(true)}
            className="rounded-2xl overflow-hidden active:opacity-90"
          >
            <LinearGradient
              colors={["#1e293b", "#0f172a"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
            >
              <Ionicons name="add-circle" size={22} color="white" />
              <Text className="text-white text-lg font-semibold ml-2">
                {activeTab === "inventory" ? "Add Device" : activeTab === "accessories" ? "Add Accessory" : activeTab === "custom" ? "Add Custom Item" : "Add Cashier User"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Content */}
        <View className="mt-5">
          {activeTab === "inventory" && (
            <>
              <Text className="text-xl font-bold text-white mb-3">Current Inventory</Text>

              {inventory.length === 0 ? (
                <View className="bg-slate-800/50 rounded-2xl p-8 items-center border border-slate-700/50">
                  <Ionicons name="cube-outline" size={48} color="#64748b" />
                  <Text className="text-slate-400 mt-3 text-center">
                    No inventory items yet
                  </Text>
                </View>
              ) : (
                <View className="gap-3">
                  {inventory.map((item) => (
                    <View key={item.id} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
                      <View className="flex-row items-start justify-between mb-3">
                        <View className="flex-1">
                          <Text className="text-white font-bold text-lg">
                            {item.model}
                          </Text>
                          <Text className="text-slate-400 mt-1">
                            {item.storage} • {item.color}
                          </Text>
                          <View
                            className={`self-start mt-2 px-2 py-1 rounded ${
                              item.condition === "New"
                                ? "bg-green-500/20"
                                : item.condition === "Refurbished"
                                ? "bg-blue-500/20"
                                : "bg-orange-500/20"
                            }`}
                          >
                            <Text
                              className={`text-xs font-semibold ${
                                item.condition === "New"
                                  ? "text-green-400"
                                  : item.condition === "Refurbished"
                                  ? "text-blue-400"
                                  : "text-orange-400"
                              }`}
                            >
                              {item.condition}
                            </Text>
                          </View>
                        </View>
                        <Pressable
                          onPress={() => deleteInventoryItem(item.id)}
                          className="p-2 bg-red-500/20 rounded-lg active:opacity-80"
                        >
                          <Ionicons name="trash-outline" size={18} color="#ef4444" />
                        </Pressable>
                      </View>

                      <View className="pt-3 border-t border-slate-700/50 flex-row items-center justify-between">
                        <View>
                          <Text className="text-slate-400 text-xs">PRICE</Text>
                          <Text className="text-white font-bold text-lg mt-0.5">
                            {formatCurrency(item.price, currency)}
                          </Text>
                        </View>

                        <View className="px-4 py-2 bg-slate-700 rounded-lg min-w-16 items-center">
                          <Text className="text-slate-400 text-xs">QTY</Text>
                          <Text className="text-white font-bold text-xl">
                            {item.quantity}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {activeTab === "accessories" && (
            <>
              <Text className="text-xl font-bold text-white mb-3">Accessories</Text>

              {accessories.length === 0 ? (
                <View className="bg-slate-800/50 rounded-2xl p-8 items-center border border-slate-700/50">
                  <Ionicons name="hardware-chip-outline" size={48} color="#64748b" />
                  <Text className="text-slate-400 mt-3 text-center">
                    No accessories yet
                  </Text>
                </View>
              ) : (
                <View className="gap-3">
                  {accessories.map((item) => (
                    <View key={item.id} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
                      <View className="flex-row items-start justify-between mb-3">
                        <View className="flex-1">
                          <Text className="text-white font-bold text-lg">
                            {item.name}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => deleteAccessory(item.id)}
                          className="p-2 bg-red-500/20 rounded-lg active:opacity-80"
                        >
                          <Ionicons name="trash-outline" size={18} color="#ef4444" />
                        </Pressable>
                      </View>

                      <View className="pt-3 border-t border-slate-700/50 flex-row items-center justify-between">
                        <View>
                          <Text className="text-slate-400 text-xs">PRICE</Text>
                          <Text className="text-white font-bold text-lg mt-0.5">
                            {formatCurrency(item.price, currency)}
                          </Text>
                        </View>

                        <View className="px-4 py-2 bg-slate-700 rounded-lg min-w-16 items-center">
                          <Text className="text-slate-400 text-xs">QTY</Text>
                          <Text className="text-white font-bold text-xl">
                            {item.quantity}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {activeTab === "users" && (
            <>
              <Text className="text-xl font-bold text-gray-900 mb-3">Cashier Users</Text>

              {cashiers.length === 0 ? (
                <View className="bg-white rounded-2xl p-8 items-center">
                  <Ionicons name="people-outline" size={48} color="#d1d5db" />
                  <Text className="text-gray-400 mt-3 text-center">
                    No cashier users yet
                  </Text>
                </View>
              ) : (
                <View className="gap-3">
                  {cashiers.map((user) => (
                    <View key={user.id} className="bg-white rounded-2xl p-4 shadow-sm">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center flex-1">
                          <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                            <Text className="text-blue-600 font-bold text-lg">
                              {user.fullName.charAt(0).toUpperCase()}
                            </Text>
                          </View>
                          <View className="ml-3 flex-1">
                            <Text className="text-gray-900 font-bold text-base">
                              {user.fullName}
                            </Text>
                            <Text className="text-gray-500 text-sm">@{user.username}</Text>
                            <View
                              className={`self-start mt-1 px-2 py-0.5 rounded ${
                                user.isActive ? "bg-green-100" : "bg-gray-100"
                              }`}
                            >
                              <Text
                                className={`text-xs font-semibold ${
                                  user.isActive ? "text-green-700" : "text-gray-500"
                                }`}
                              >
                                {user.isActive ? "Active" : "Inactive"}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View className="flex-row gap-2">
                          <Pressable
                            onPress={() =>
                              updateCashier(user.id, { isActive: !user.isActive })
                            }
                            className="p-2 bg-blue-50 rounded-lg"
                          >
                            <Ionicons
                              name={user.isActive ? "pause" : "play"}
                              size={18}
                              color="#2563eb"
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => deleteCashier(user.id)}
                            className="p-2 bg-red-50 rounded-lg"
                          >
                            <Ionicons name="trash-outline" size={18} color="#dc2626" />
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {/* Custom Items Tab */}
          {activeTab === "custom" && (
            <View className="px-5">
              <View className="bg-blue-50 rounded-2xl p-4 mb-4">
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={24} color="#3b82f6" />
                  <View className="flex-1 ml-3">
                    <Text className="text-blue-900 font-semibold mb-1">Custom Items</Text>
                    <Text className="text-blue-700 text-sm">
                      Add any device manually - iPhones, iPads, MacBooks, or any custom device not in the preset list.
                    </Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() => setShowAddModal(true)}
                className="bg-blue-600 rounded-2xl p-4 items-center active:opacity-80 mb-4"
              >
                <Text className="text-white text-base font-semibold">+ Add Custom Item</Text>
              </Pressable>

              {inventory.length === 0 && (
                <View className="bg-white rounded-2xl p-8 items-center">
                  <Ionicons name="cube-outline" size={48} color="#d1d5db" />
                  <Text className="text-gray-400 mt-3 text-center">
                    No custom items added yet
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <View>
              {/* Summary Stats */}
              <View className="flex-row gap-3 mb-4">
                <View className="flex-1">
                  <LinearGradient
                    colors={["#3b82f6", "#2563eb"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ borderRadius: 16, padding: 16 }}
                  >
                    <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mb-3">
                      <Ionicons name="receipt" size={22} color="white" />
                    </View>
                    <Text className="text-blue-100 text-sm font-medium">Total Sales</Text>
                    <Text className="text-white text-2xl font-bold mt-1">
                      {getTotalSalesCount()}
                    </Text>
                  </LinearGradient>
                </View>

                <View className="flex-1">
                  <LinearGradient
                    colors={["#10b981", "#059669"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ borderRadius: 16, padding: 16 }}
                  >
                    <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mb-3">
                      <Ionicons name="cash" size={22} color="white" />
                    </View>
                    <Text className="text-green-100 text-sm font-medium">Total Revenue</Text>
                    <Text className="text-white text-2xl font-bold mt-1">
                      {formatCurrency(getTotalRevenue(), currency)}
                    </Text>
                  </LinearGradient>
                </View>
              </View>

              {/* Daily Revenue */}
              <View className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 mb-4">
                <View className="flex-row items-center mb-4">
                  <View className="w-10 h-10 bg-blue-500/20 rounded-xl items-center justify-center">
                    <Ionicons name="bar-chart" size={20} color="#60a5fa" />
                  </View>
                  <Text className="text-white font-bold text-lg ml-3">Daily Revenue (Last 30 Days)</Text>
                </View>

                {getDailyRevenue().length === 0 ? (
                  <View className="items-center py-8">
                    <Ionicons name="analytics-outline" size={48} color="#64748b" />
                    <Text className="text-slate-400 mt-3 text-center">No sales data yet</Text>
                  </View>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row gap-2 items-end" style={{ minHeight: 120 }}>
                      {getDailyRevenue().map((day, index) => {
                        const maxRevenue = Math.max(...getDailyRevenue().map(d => d.revenue));
                        const barHeight = maxRevenue > 0 ? (day.revenue / maxRevenue) * 80 : 0;
                        return (
                          <View key={index} className="items-center">
                            <Text className="text-slate-400 text-xs mb-1">
                              {formatCurrency(day.revenue, currency)}
                            </Text>
                            <View
                              className="bg-blue-500 rounded-t-lg w-8"
                              style={{ height: Math.max(barHeight, 4) }}
                            />
                            <Text className="text-slate-500 text-xs mt-2">{day.date}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </ScrollView>
                )}
              </View>

              {/* Top Selling Devices */}
              <View className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 mb-4">
                <View className="flex-row items-center mb-4">
                  <View className="w-10 h-10 bg-purple-500/20 rounded-xl items-center justify-center">
                    <Ionicons name="phone-portrait" size={20} color="#a78bfa" />
                  </View>
                  <Text className="text-white font-bold text-lg ml-3">Top Selling Devices</Text>
                </View>

                {getTopSellingDevices().length === 0 ? (
                  <View className="items-center py-8">
                    <Ionicons name="phone-portrait-outline" size={48} color="#64748b" />
                    <Text className="text-slate-400 mt-3 text-center">No device sales yet</Text>
                  </View>
                ) : (
                  <View className="gap-2">
                    {getTopSellingDevices().map((device, index) => (
                      <View key={index} className="flex-row items-center justify-between py-2 border-b border-slate-700/30">
                        <View className="flex-row items-center flex-1">
                          <View className={`w-7 h-7 rounded-full items-center justify-center ${
                            index === 0 ? "bg-yellow-500/20" : index === 1 ? "bg-slate-400/20" : index === 2 ? "bg-orange-500/20" : "bg-slate-700/50"
                          }`}>
                            <Text className={`font-bold text-sm ${
                              index === 0 ? "text-yellow-400" : index === 1 ? "text-slate-300" : index === 2 ? "text-orange-400" : "text-slate-400"
                            }`}>
                              {index + 1}
                            </Text>
                          </View>
                          <Text className="text-white font-medium ml-3 flex-1" numberOfLines={1}>
                            {device.name}
                          </Text>
                        </View>
                        <View className="bg-purple-500/20 px-3 py-1 rounded-lg">
                          <Text className="text-purple-300 font-semibold">{device.quantity} sold</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Top Cashiers */}
              <View className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4">
                <View className="flex-row items-center mb-4">
                  <View className="w-10 h-10 bg-emerald-500/20 rounded-xl items-center justify-center">
                    <Ionicons name="people" size={20} color="#34d399" />
                  </View>
                  <Text className="text-white font-bold text-lg ml-3">Top Cashiers</Text>
                </View>

                {getTopCashiers().length === 0 ? (
                  <View className="items-center py-8">
                    <Ionicons name="people-outline" size={48} color="#64748b" />
                    <Text className="text-slate-400 mt-3 text-center">No cashier data yet</Text>
                  </View>
                ) : (
                  <View className="gap-2">
                    {getTopCashiers().map((cashier, index) => (
                      <View key={index} className="flex-row items-center justify-between py-3 border-b border-slate-700/30">
                        <View className="flex-row items-center flex-1">
                          <View className={`w-10 h-10 rounded-full items-center justify-center ${
                            index === 0 ? "bg-yellow-500/20" : index === 1 ? "bg-slate-400/20" : index === 2 ? "bg-orange-500/20" : "bg-slate-700/50"
                          }`}>
                            <Text className={`font-bold text-lg ${
                              index === 0 ? "text-yellow-400" : index === 1 ? "text-slate-300" : index === 2 ? "text-orange-400" : "text-slate-400"
                            }`}>
                              {cashier.name.charAt(0).toUpperCase()}
                            </Text>
                          </View>
                          <View className="ml-3 flex-1">
                            <Text className="text-white font-medium" numberOfLines={1}>{cashier.name}</Text>
                            <Text className="text-slate-400 text-sm">{cashier.sales} sales</Text>
                          </View>
                        </View>
                        <View className="items-end">
                          <Text className="text-emerald-400 font-bold">
                            {formatCurrency(cashier.revenue, currency)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <View className="px-5">
              <Text className="text-xl font-bold text-gray-900 mb-4">App Settings</Text>

              {/* App Store Name */}
              <View className="bg-white rounded-2xl p-5 mb-4">
                <Text className="text-lg font-bold text-gray-900 mb-3">App Store Name</Text>
                <Text className="text-gray-600 text-sm mb-4">
                  Customize the name of your business displayed in the app
                </Text>

                {editingAppName ? (
                  <View>
                    <TextInput
                      value={tempAppName}
                      onChangeText={setTempAppName}
                      placeholder="Enter app name"
                      className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                      placeholderTextColor="#9ca3af"
                      autoFocus
                    />
                    <View className="flex-row gap-2">
                      <Pressable
                        onPress={() => {
                          setEditingAppName(false);
                          setTempAppName("");
                        }}
                        className="flex-1 py-3 rounded-xl bg-gray-200 items-center"
                      >
                        <Text className="font-semibold text-gray-700">Cancel</Text>
                      </Pressable>
                      <Pressable
                        onPress={handleSaveAppName}
                        className="flex-1 py-3 rounded-xl bg-blue-600 items-center"
                      >
                        <Text className="font-semibold text-white">Save</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View>
                    <View className="flex-row items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
                      <View>
                        <Text className="text-gray-500 text-xs mb-1">Current Name</Text>
                        <Text className="text-gray-900 font-bold text-lg">{appStoreName}</Text>
                      </View>
                      <Pressable
                        onPress={() => {
                          setTempAppName(appStoreName);
                          setEditingAppName(true);
                        }}
                        className="px-4 py-2 bg-blue-600 rounded-lg"
                      >
                        <Text className="text-white font-semibold text-sm">Edit</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>

              {/* Password Change */}
              <View className="bg-white rounded-2xl p-5 mb-4">
                <Text className="text-lg font-bold text-gray-900 mb-3">Admin Password</Text>
                <Text className="text-gray-600 text-sm mb-4">
                  Change your admin password for security
                </Text>

                {showPasswordChange ? (
                  <View>
                    <TextInput
                      value={oldPasswordInput}
                      onChangeText={setOldPasswordInput}
                      placeholder="Current password"
                      secureTextEntry
                      className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                      placeholderTextColor="#9ca3af"
                    />
                    <TextInput
                      value={newPasswordInput}
                      onChangeText={setNewPasswordInput}
                      placeholder="New password (min 6 characters)"
                      secureTextEntry
                      className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                      placeholderTextColor="#9ca3af"
                    />
                    <TextInput
                      value={confirmPasswordInput}
                      onChangeText={setConfirmPasswordInput}
                      placeholder="Confirm new password"
                      secureTextEntry
                      className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                      placeholderTextColor="#9ca3af"
                    />
                    <View className="flex-row gap-2">
                      <Pressable
                        onPress={() => {
                          setShowPasswordChange(false);
                          setOldPasswordInput("");
                          setNewPasswordInput("");
                          setConfirmPasswordInput("");
                        }}
                        className="flex-1 py-3 rounded-xl bg-gray-200 items-center"
                      >
                        <Text className="font-semibold text-gray-700">Cancel</Text>
                      </Pressable>
                      <Pressable
                        onPress={handleChangePassword}
                        className="flex-1 py-3 rounded-xl bg-blue-600 items-center"
                      >
                        <Text className="font-semibold text-white">Change Password</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setShowPasswordChange(true)}
                    className="py-3 px-4 bg-blue-600 rounded-xl items-center"
                  >
                    <Text className="text-white font-semibold">Change Password</Text>
                  </Pressable>
                )}
              </View>

              {/* Currency Setting */}
              <View className="bg-white rounded-2xl p-5 mb-4">
                <Text className="text-lg font-bold text-gray-900 mb-3">Currency</Text>
                <Text className="text-gray-600 text-sm mb-4">
                  Select the currency for all prices in the app
                </Text>

                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => setCurrency("USD")}
                    className={`flex-1 p-4 rounded-xl border-2 ${
                      currency === "USD" ? "border-blue-600 bg-blue-50" : "border-gray-200"
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <View>
                        <Text className={`font-bold text-lg ${currency === "USD" ? "text-blue-900" : "text-gray-900"}`}>
                          USD
                        </Text>
                        <Text className={`text-sm mt-1 ${currency === "USD" ? "text-blue-700" : "text-gray-500"}`}>
                          US Dollar ($)
                        </Text>
                      </View>
                      {currency === "USD" && (
                        <View className="w-6 h-6 bg-blue-600 rounded-full items-center justify-center">
                          <Ionicons name="checkmark" size={16} color="white" />
                        </View>
                      )}
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => setCurrency("GHS")}
                    className={`flex-1 p-4 rounded-xl border-2 ${
                      currency === "GHS" ? "border-blue-600 bg-blue-50" : "border-gray-200"
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <View>
                        <Text className={`font-bold text-lg ${currency === "GHS" ? "text-blue-900" : "text-gray-900"}`}>
                          GHS
                        </Text>
                        <Text className={`text-sm mt-1 ${currency === "GHS" ? "text-blue-700" : "text-gray-500"}`}>
                          Ghanaian Cedi (₵)
                        </Text>
                      </View>
                      {currency === "GHS" && (
                        <View className="w-6 h-6 bg-blue-600 rounded-full items-center justify-center">
                          <Ionicons name="checkmark" size={16} color="white" />
                        </View>
                      )}
                    </View>
                  </Pressable>
                </View>

                {currency && (
                  <View className="mt-4 p-3 bg-green-50 rounded-lg">
                    <Text className="text-green-800 text-sm">
                      ✓ Currency set to {currency === "USD" ? "US Dollar ($)" : "Ghanaian Cedi (₵)"}
                    </Text>
                  </View>
                )}
              </View>

              {/* Backup & Restore */}
              <View className="bg-white rounded-2xl p-5 mb-4">
                <Text className="text-lg font-bold text-gray-900 mb-3">Backup & Restore</Text>
                <Text className="text-gray-600 text-sm mb-4">
                  Export your data to iCloud Drive or restore from a backup file
                </Text>

                <View className="gap-3">
                  <Pressable
                    onPress={handleExportBackup}
                    className="flex-row items-center justify-between p-4 bg-blue-50 rounded-xl border-2 border-blue-200"
                  >
                    <View className="flex-row items-center gap-3">
                      <View className="w-10 h-10 bg-blue-600 rounded-full items-center justify-center">
                        <Ionicons name="cloud-upload-outline" size={20} color="white" />
                      </View>
                      <View>
                        <Text className="font-bold text-blue-900">Export Backup</Text>
                        <Text className="text-blue-700 text-sm">Save to iCloud Drive</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#2563eb" />
                  </Pressable>

                  <Pressable
                    onPress={handleImportBackup}
                    className="flex-row items-center justify-between p-4 bg-green-50 rounded-xl border-2 border-green-200"
                  >
                    <View className="flex-row items-center gap-3">
                      <View className="w-10 h-10 bg-green-600 rounded-full items-center justify-center">
                        <Ionicons name="cloud-download-outline" size={20} color="white" />
                      </View>
                      <View>
                        <Text className="font-bold text-green-900">Restore Backup</Text>
                        <Text className="text-green-700 text-sm">Import from file</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#16a34a" />
                  </Pressable>
                </View>

                <View className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <View className="flex-row items-start gap-2">
                    <Ionicons name="information-circle" size={20} color="#ca8a04" />
                    <Text className="text-yellow-800 text-xs flex-1">
                      Passwords are not included in backups for security. You will need to recreate cashier accounts after restoring.
                    </Text>
                  </View>
                </View>
              </View>

              {/* App Info */}
              <View className="bg-white rounded-2xl p-5">
                <Text className="text-lg font-bold text-gray-900 mb-3">About</Text>
                <View className="gap-2">
                  <View className="flex-row items-center justify-between py-2">
                    <Text className="text-gray-600">App Name</Text>
                    <Text className="text-gray-900 font-semibold">{appStoreName} POS</Text>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-t border-gray-100">
                    <Text className="text-gray-600">Version</Text>
                    <Text className="text-gray-900 font-semibold">1.0.0</Text>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-t border-gray-100">
                    <Text className="text-gray-600">Total Devices</Text>
                    <Text className="text-gray-900 font-semibold">{inventory.length}</Text>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-t border-gray-100">
                    <Text className="text-gray-600">Total Sales</Text>
                    <Text className="text-gray-900 font-semibold">{usePOSStore.getState().sales.length}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">
              {activeTab === "inventory"
                ? "Add Device"
                : activeTab === "accessories"
                ? "Add Accessory"
                : activeTab === "custom"
                ? "Add Custom Item"
                : "Add Cashier User"}
            </Text>
            <Pressable
              onPress={() => {
                setShowAddModal(false);
                resetForms();
              }}
              className="p-2"
            >
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            {activeTab === "inventory" && (
              <View className="px-5 pt-5">
                {/* Model Picker */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">iPhone Model</Text>
                <Pressable
                  onPress={() => setShowModelPicker(!showModelPicker)}
                  className="bg-white rounded-2xl p-4 flex-row items-center justify-between mb-3"
                >
                  <Text className={selectedModel ? "text-gray-900 font-medium" : "text-gray-400"}>
                    {selectedModel || "Select model"}
                  </Text>
                  <Ionicons
                    name={showModelPicker ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#9ca3af"
                  />
                </Pressable>

                {showModelPicker && (
                  <View className="bg-white rounded-2xl mb-3 max-h-64 overflow-hidden">
                    <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
                      {iPhoneModels.map((device) => (
                        <Pressable
                          key={device.model}
                          onPress={() => {
                            setSelectedModel(device.model);
                            setSelectedStorage("");
                            setSelectedColor("");
                            setShowModelPicker(false);
                          }}
                          className={`p-4 border-b border-gray-100 ${
                            selectedModel === device.model ? "bg-orange-50" : ""
                          }`}
                        >
                          <Text
                            className={
                              selectedModel === device.model
                                ? "text-orange-600 font-semibold"
                                : "text-gray-900"
                            }
                          >
                            {device.model}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Storage */}
                {selectedDevice && (
                  <View className="mb-3">
                    <Text className="text-gray-600 font-semibold mb-2 ml-1">Storage</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {selectedDevice.storageOptions.map((storage) => (
                        <Pressable
                          key={storage}
                          onPress={() => setSelectedStorage(storage)}
                          className={`px-4 py-2.5 rounded-xl ${
                            selectedStorage === storage ? "bg-gray-900" : "bg-white"
                          }`}
                        >
                          <Text
                            className={
                              selectedStorage === storage
                                ? "text-white font-semibold"
                                : "text-gray-700"
                            }
                          >
                            {storage}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}

                {/* Color */}
                {selectedDevice && (
                  <View className="mb-3">
                    <Text className="text-gray-600 font-semibold mb-2 ml-1">Color</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {selectedDevice.colorOptions.map((color) => (
                        <Pressable
                          key={color}
                          onPress={() => setSelectedColor(color)}
                          className={`px-4 py-2.5 rounded-xl ${
                            selectedColor === color ? "bg-gray-900" : "bg-white"
                          }`}
                        >
                          <Text
                            className={
                              selectedColor === color
                                ? "text-white font-semibold"
                                : "text-gray-700"
                            }
                          >
                            {color}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}

                {/* Condition */}
                <View className="mb-3">
                  <Text className="text-gray-600 font-semibold mb-2 ml-1">Condition</Text>
                  <View className="flex-row gap-2">
                    {(["New", "Refurbished", "Used"] as const).map((cond) => (
                      <Pressable
                        key={cond}
                        onPress={() => setCondition(cond)}
                        className={`flex-1 py-3 rounded-xl items-center ${
                          condition === cond ? "bg-gray-900" : "bg-white"
                        }`}
                      >
                        <Text
                          className={
                            condition === cond ? "text-white font-semibold" : "text-gray-700"
                          }
                        >
                          {cond}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Quantity */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Quantity</Text>
                  <TextInput
                    value={quantity}
                    onChangeText={setQuantity}
                    placeholder="Enter quantity"
                    keyboardType="numeric"
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg font-semibold"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Price */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Price per Unit</Text>
                  <View className="flex-row items-center bg-gray-100 rounded-xl px-4">
                    <Text className="text-gray-500 text-lg font-medium">$</Text>
                    <TextInput
                      value={price}
                      onChangeText={setPrice}
                      placeholder="0"
                      keyboardType="numeric"
                      className="flex-1 py-3.5 px-2 text-gray-900 text-lg font-semibold"
                      placeholderTextColor="#9ca3af"
                    />
                  </View>
                </View>

                {/* Submit Button */}
                <Pressable
                  onPress={handleAddInventory}
                  className="bg-orange-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
                >
                  <Text className="text-white text-lg font-bold">Add to Inventory</Text>
                </Pressable>
              </View>
            )}

            {activeTab === "accessories" && (
              <View className="px-5 pt-5">
                {/* Accessory Name */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Accessory Name</Text>
                  <TextInput
                    value={accessoryName}
                    onChangeText={setAccessoryName}
                    placeholder="e.g., iPhone Case, Charger, Screen Protector"
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Price */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Price</Text>
                  <View className="flex-row items-center bg-gray-100 rounded-xl px-4">
                    <Text className="text-gray-500 text-lg font-medium">$</Text>
                    <TextInput
                      value={accessoryPrice}
                      onChangeText={setAccessoryPrice}
                      placeholder="0"
                      keyboardType="numeric"
                      className="flex-1 py-3.5 px-2 text-gray-900 text-lg font-semibold"
                      placeholderTextColor="#9ca3af"
                    />
                  </View>
                </View>

                {/* Quantity */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Quantity</Text>
                  <TextInput
                    value={accessoryQuantity}
                    onChangeText={setAccessoryQuantity}
                    placeholder="Enter quantity"
                    keyboardType="numeric"
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg font-semibold"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Submit Button */}
                <Pressable
                  onPress={handleAddAccessory}
                  className="bg-purple-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
                >
                  <Text className="text-white text-lg font-bold">Add Accessory</Text>
                </Pressable>
              </View>
            )}

            {activeTab === "users" && (
              <View className="px-5 pt-5">
                {/* Full Name */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Full Name</Text>
                  <TextInput
                    value={userFullName}
                    onChangeText={setUserFullName}
                    placeholder="Enter full name"
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Username */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Username</Text>
                  <TextInput
                    value={userUsername}
                    onChangeText={setUserUsername}
                    placeholder="Enter username (min 3 chars)"
                    autoCapitalize="none"
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Password */}
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-gray-600 font-semibold mb-2">Password</Text>
                  <TextInput
                    value={userPassword}
                    onChangeText={setUserPassword}
                    placeholder="Enter password (min 4 chars)"
                    secureTextEntry
                    className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 text-lg"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                {/* Submit Button */}
                <Pressable
                  onPress={handleAddUser}
                  className="bg-blue-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
                >
                  <Text className="text-white text-lg font-bold">Add Cashier User</Text>
                </Pressable>
              </View>
            )}

            {/* Custom Item Form */}
            {activeTab === "custom" && (
              <View className="px-5 pt-5">
                <View className="bg-blue-50 rounded-xl p-4 mb-4">
                  <Text className="text-blue-900 text-sm">
                    Add any device - iPhone models not in the list, iPads, MacBooks, or any custom device.
                  </Text>
                </View>

                {/* Model Name */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Device Model</Text>
                <TextInput
                  value={customModel}
                  onChangeText={setCustomModel}
                  placeholder="e.g., iPad Pro 12.9, MacBook Air M2"
                  className="bg-white rounded-2xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />

                {/* Storage */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Storage Capacity</Text>
                <TextInput
                  value={customStorage}
                  onChangeText={setCustomStorage}
                  placeholder="e.g., 256GB, 512GB, 1TB"
                  className="bg-white rounded-2xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />

                {/* Color */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Color</Text>
                <TextInput
                  value={customColor}
                  onChangeText={setCustomColor}
                  placeholder="e.g., Space Gray, Silver"
                  className="bg-white rounded-2xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />

                {/* Condition */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Condition</Text>
                <View className="flex-row gap-2 mb-3">
                  {(["New", "Refurbished", "Used"] as const).map((cond) => (
                    <Pressable
                      key={cond}
                      onPress={() => setCustomCondition(cond)}
                      className={`flex-1 py-3 rounded-xl ${
                        customCondition === cond ? "bg-blue-600" : "bg-white"
                      }`}
                    >
                      <Text
                        className={`text-center font-semibold ${
                          customCondition === cond ? "text-white" : "text-gray-700"
                        }`}
                      >
                        {cond}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Quantity */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Quantity</Text>
                <TextInput
                  value={customQuantity}
                  onChangeText={setCustomQuantity}
                  placeholder="Enter quantity"
                  keyboardType="number-pad"
                  className="bg-white rounded-2xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />

                {/* Price */}
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Price</Text>
                <TextInput
                  value={customPrice}
                  onChangeText={setCustomPrice}
                  placeholder="Enter price"
                  keyboardType="decimal-pad"
                  className="bg-white rounded-2xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />

                {/* Submit Button */}
                <Pressable
                  onPress={handleAddCustomItem}
                  className="bg-blue-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
                >
                  <Text className="text-white text-lg font-bold">Add Custom Item</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Message Modal (Error/Success) */}
      <Modal
        visible={showError}
        transparent
        animationType="fade"
        onRequestClose={() => setShowError(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className={`w-14 h-14 rounded-full items-center justify-center self-center mb-4 ${
              messageType === "success" ? "bg-green-100" : "bg-red-100"
            }`}>
              <Ionicons
                name={messageType === "success" ? "checkmark-circle" : "alert-circle"}
                size={28}
                color={messageType === "success" ? "#16a34a" : "#dc2626"}
              />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              {messageType === "success" ? "Success" : "Error"}
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              {errorMessage}
            </Text>
            <Pressable
              onPress={() => setShowError(false)}
              className="bg-gray-900 rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-white font-bold text-base">OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Password Confirmation Modal */}
      <Modal
        visible={showPasswordConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowPasswordConfirmModal(false);
          setPasswordConfirmInput("");
          setPendingAction(null);
        }}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className={`w-14 h-14 rounded-full items-center justify-center self-center mb-4 ${
              pendingAction === "reset" ? "bg-red-100" : "bg-emerald-100"
            }`}>
              <Ionicons
                name={pendingAction === "reset" ? "warning" : "shield-checkmark"}
                size={28}
                color={pendingAction === "reset" ? "#dc2626" : "#059669"}
              />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              {pendingAction === "reset" ? "Reset Inventory" : "Add 10 to All Items"}
            </Text>
            <Text className="text-gray-600 text-center mb-4">
              {pendingAction === "reset"
                ? "This will reset ALL inventory quantities to zero. Enter admin password to confirm."
                : "This will add 10 pieces to each inventory item. Enter admin password to confirm."}
            </Text>

            <TextInput
              value={passwordConfirmInput}
              onChangeText={setPasswordConfirmInput}
              placeholder="Enter admin password"
              secureTextEntry
              className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-4"
              placeholderTextColor="#9ca3af"
              autoFocus
            />

            <View className="flex-row gap-3">
              <Pressable
                onPress={() => {
                  setShowPasswordConfirmModal(false);
                  setPasswordConfirmInput("");
                  setPendingAction(null);
                }}
                className="flex-1 py-3.5 bg-gray-200 rounded-xl items-center"
              >
                <Text className="text-gray-700 font-bold">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={executePendingAction}
                className={`flex-1 py-3.5 rounded-xl items-center ${
                  pendingAction === "reset" ? "bg-red-600" : "bg-emerald-600"
                }`}
              >
                <Text className="text-white font-bold">Confirm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
