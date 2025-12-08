import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { iPhoneModels, Buyer, Sale } from "../types/pos";
import { v4 as uuidv4 } from "uuid";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function NewSaleScreen() {
  const navigation = useNavigation<NavigationProp>();
  const buyers = usePOSStore((s) => s.buyers);
  const addSale = usePOSStore((s) => s.addSale);
  const addBuyer = usePOSStore((s) => s.addBuyer);
  const getInventoryItem = usePOSStore((s) => s.getInventoryItem);
  const decreaseInventory = usePOSStore((s) => s.decreaseInventory);

  // Buyer selection
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
  const [showBuyerPicker, setShowBuyerPicker] = useState(false);
  const [buyerSearch, setBuyerSearch] = useState("");

  // New buyer form
  const [showNewBuyerForm, setShowNewBuyerForm] = useState(false);
  const [newBuyerName, setNewBuyerName] = useState("");
  const [newBuyerPhone, setNewBuyerPhone] = useState("");
  const [newBuyerEmail, setNewBuyerEmail] = useState("");
  const [newBuyerAddress, setNewBuyerAddress] = useState("");

  // Device selection
  const [selectedModel, setSelectedModel] = useState("");
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [condition, setCondition] = useState<"New" | "Refurbished" | "Used">("New");

  // IMEI and price
  const [imei, setImei] = useState("");
  const [imei2, setImei2] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [price, setPrice] = useState("");
  const [notes, setNotes] = useState("");

  const selectedDevice = iPhoneModels.find((d) => d.model === selectedModel);

  // Get inventory item for selected device configuration
  const inventoryItem = useMemo(() => {
    if (selectedModel && selectedStorage && selectedColor && condition) {
      return getInventoryItem(selectedModel, selectedStorage, selectedColor, condition);
    }
    return undefined;
  }, [selectedModel, selectedStorage, selectedColor, condition, getInventoryItem]);

  // Auto-populate price when inventory item is found
  useMemo(() => {
    if (inventoryItem && !price) {
      setPrice(inventoryItem.price.toString());
    }
  }, [inventoryItem]);

  const filteredBuyers = useMemo(() => {
    if (!buyerSearch) return buyers;
    const search = buyerSearch.toLowerCase();
    return buyers.filter(
      (b) =>
        b.name.toLowerCase().includes(search) ||
        b.phone.includes(search)
    );
  }, [buyers, buyerSearch]);

  const handleCreateBuyer = () => {
    if (!newBuyerName.trim() || !newBuyerPhone.trim()) {
      Alert.alert("Required Fields", "Please enter buyer name and phone number");
      return;
    }

    const newBuyer: Buyer = {
      id: uuidv4(),
      name: newBuyerName.trim(),
      phone: newBuyerPhone.trim(),
      email: newBuyerEmail.trim() || undefined,
      address: newBuyerAddress.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    addBuyer(newBuyer);
    setSelectedBuyer(newBuyer);
    setShowNewBuyerForm(false);
    setNewBuyerName("");
    setNewBuyerPhone("");
    setNewBuyerEmail("");
    setNewBuyerAddress("");
  };

  const handleSubmit = () => {
    if (!selectedBuyer) {
      Alert.alert("Select Buyer", "Please select or create a buyer");
      return;
    }
    if (!selectedModel) {
      Alert.alert("Select Device", "Please select an iPhone model");
      return;
    }
    if (!selectedStorage) {
      Alert.alert("Select Storage", "Please select storage capacity");
      return;
    }
    if (!selectedColor) {
      Alert.alert("Select Color", "Please select device color");
      return;
    }
    if (!imei.trim() || imei.length < 15) {
      Alert.alert("Invalid IMEI", "Please enter a valid 15-digit IMEI number");
      return;
    }
    if (!price.trim() || isNaN(Number(price))) {
      Alert.alert("Invalid Price", "Please enter a valid price");
      return;
    }

    // Check inventory
    if (inventoryItem && inventoryItem.quantity === 0) {
      Alert.alert(
        "Out of Stock",
        "This device is out of stock. Do you want to continue anyway?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Continue", onPress: () => completeSale() },
        ]
      );
      return;
    }

    completeSale();
  };

  const completeSale = () => {
    const now = new Date();
    const sale: Sale = {
      id: uuidv4(),
      buyerId: selectedBuyer!.id,
      buyerName: selectedBuyer!.name,
      deviceModel: selectedModel,
      imei: imei.trim(),
      imei2: imei2.trim() || undefined,
      serialNumber: serialNumber.trim() || undefined,
      color: selectedColor,
      storage: selectedStorage,
      condition,
      price: Number(price),
      saleDate: now.toISOString().split("T")[0],
      saleTime: now.toTimeString().split(" ")[0],
      notes: notes.trim() || undefined,
    };

    addSale(sale);

    // Decrease inventory if item exists
    if (inventoryItem && inventoryItem.quantity > 0) {
      decreaseInventory(selectedModel, selectedStorage, selectedColor, condition);
    }

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Buyer Section */}
        <View className="px-5 pt-5">
          <Text className="text-lg font-bold text-gray-900 mb-3">Customer</Text>

          {selectedBuyer ? (
            <View className="bg-white rounded-2xl p-4 flex-row items-center">
              <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                <Text className="text-blue-600 font-bold text-lg">
                  {selectedBuyer.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-gray-900 font-semibold">{selectedBuyer.name}</Text>
                <Text className="text-gray-500 text-sm">{selectedBuyer.phone}</Text>
              </View>
              <Pressable
                onPress={() => {
                  setSelectedBuyer(null);
                  setShowBuyerPicker(true);
                }}
                className="px-3 py-2 bg-gray-100 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-sm">Change</Text>
              </Pressable>
            </View>
          ) : showBuyerPicker ? (
            <View className="bg-white rounded-2xl overflow-hidden">
              <View className="p-3 border-b border-gray-100">
                <View className="flex-row items-center bg-gray-100 rounded-xl px-3">
                  <Ionicons name="search" size={18} color="#9ca3af" />
                  <TextInput
                    value={buyerSearch}
                    onChangeText={setBuyerSearch}
                    placeholder="Search customers..."
                    className="flex-1 py-3 px-2 text-gray-900"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <Pressable
                onPress={() => {
                  setShowBuyerPicker(false);
                  setShowNewBuyerForm(true);
                }}
                className="p-4 flex-row items-center border-b border-gray-100 active:bg-gray-50"
              >
                <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                  <Ionicons name="add" size={22} color="#16a34a" />
                </View>
                <Text className="ml-3 text-green-600 font-semibold">Add New Customer</Text>
              </Pressable>

              {filteredBuyers.length === 0 ? (
                <View className="p-6 items-center">
                  <Text className="text-gray-400">No customers found</Text>
                </View>
              ) : (
                filteredBuyers.slice(0, 5).map((buyer) => (
                  <Pressable
                    key={buyer.id}
                    onPress={() => {
                      setSelectedBuyer(buyer);
                      setShowBuyerPicker(false);
                      setBuyerSearch("");
                    }}
                    className="p-4 flex-row items-center border-b border-gray-100 active:bg-gray-50"
                  >
                    <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center">
                      <Text className="text-gray-600 font-semibold">
                        {buyer.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View className="ml-3">
                      <Text className="text-gray-900 font-medium">{buyer.name}</Text>
                      <Text className="text-gray-500 text-sm">{buyer.phone}</Text>
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          ) : showNewBuyerForm ? (
            <View className="bg-white rounded-2xl p-4">
              <Text className="text-gray-700 font-semibold mb-3">New Customer</Text>
              <TextInput
                value={newBuyerName}
                onChangeText={setNewBuyerName}
                placeholder="Full Name *"
                className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-3"
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                value={newBuyerPhone}
                onChangeText={setNewBuyerPhone}
                placeholder="Phone Number *"
                keyboardType="phone-pad"
                className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-3"
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                value={newBuyerEmail}
                onChangeText={setNewBuyerEmail}
                placeholder="Email (optional)"
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-3"
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                value={newBuyerAddress}
                onChangeText={setNewBuyerAddress}
                placeholder="Address (optional)"
                multiline
                className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-4"
                placeholderTextColor="#9ca3af"
              />
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => {
                    setShowNewBuyerForm(false);
                    setShowBuyerPicker(true);
                  }}
                  className="flex-1 py-3 bg-gray-100 rounded-xl items-center"
                >
                  <Text className="text-gray-600 font-semibold">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleCreateBuyer}
                  className="flex-1 py-3 bg-blue-600 rounded-xl items-center"
                >
                  <Text className="text-white font-semibold">Create</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowBuyerPicker(true)}
              className="bg-white rounded-2xl p-4 flex-row items-center active:opacity-80"
            >
              <View className="w-12 h-12 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons name="person-add-outline" size={22} color="#6b7280" />
              </View>
              <Text className="ml-3 text-gray-500 font-medium">Select or add customer</Text>
              <Ionicons name="chevron-forward" size={20} color="#d1d5db" className="ml-auto" />
            </Pressable>
          )}
        </View>

        {/* Device Section */}
        <View className="px-5 pt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">Device</Text>

          {/* Model Picker */}
          <Pressable
            onPress={() => setShowModelPicker(!showModelPicker)}
            className="bg-white rounded-2xl p-4 flex-row items-center justify-between mb-3"
          >
            <Text className={selectedModel ? "text-gray-900 font-medium" : "text-gray-400"}>
              {selectedModel || "Select iPhone Model"}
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
                      selectedModel === device.model ? "bg-blue-50" : ""
                    }`}
                  >
                    <Text
                      className={
                        selectedModel === device.model
                          ? "text-blue-600 font-semibold"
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

          {/* Storage Options */}
          {selectedDevice && (
            <View className="mb-3">
              <Text className="text-gray-600 font-medium mb-2 ml-1">Storage</Text>
              <View className="flex-row flex-wrap gap-2">
                {selectedDevice.storageOptions.map((storage) => (
                  <Pressable
                    key={storage}
                    onPress={() => setSelectedStorage(storage)}
                    className={`px-4 py-2.5 rounded-xl ${
                      selectedStorage === storage
                        ? "bg-gray-900"
                        : "bg-white"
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

          {/* Color Options */}
          {selectedDevice && (
            <View className="mb-3">
              <Text className="text-gray-600 font-medium mb-2 ml-1">Color</Text>
              <View className="flex-row flex-wrap gap-2">
                {selectedDevice.colorOptions.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    className={`px-4 py-2.5 rounded-xl ${
                      selectedColor === color
                        ? "bg-gray-900"
                        : "bg-white"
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
            <Text className="text-gray-600 font-medium mb-2 ml-1">Condition</Text>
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
                      condition === cond
                        ? "text-white font-semibold"
                        : "text-gray-700"
                    }
                  >
                    {cond}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* IMEI Section */}
        <View className="px-5 pt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">IMEI & Serial</Text>

          <View className="bg-white rounded-2xl p-4">
            <Text className="text-gray-600 text-sm font-medium mb-2">IMEI 1 *</Text>
            <TextInput
              value={imei}
              onChangeText={setImei}
              placeholder="Enter 15-digit IMEI"
              keyboardType="numeric"
              maxLength={15}
              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-4"
              placeholderTextColor="#9ca3af"
            />

            <Text className="text-gray-600 text-sm font-medium mb-2">IMEI 2 (Dual SIM)</Text>
            <TextInput
              value={imei2}
              onChangeText={setImei2}
              placeholder="Enter 15-digit IMEI (optional)"
              keyboardType="numeric"
              maxLength={15}
              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-4"
              placeholderTextColor="#9ca3af"
            />

            <Text className="text-gray-600 text-sm font-medium mb-2">Serial Number</Text>
            <TextInput
              value={serialNumber}
              onChangeText={setSerialNumber}
              placeholder="Enter serial number (optional)"
              autoCapitalize="characters"
              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900"
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>

        {/* Price Section */}
        <View className="px-5 pt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">Sale Details</Text>

          <View className="bg-white rounded-2xl p-4">
            {/* Inventory Status */}
            {inventoryItem && (
              <View
                className={`mb-4 p-3 rounded-xl flex-row items-center justify-between ${
                  inventoryItem.quantity > 5
                    ? "bg-green-50"
                    : inventoryItem.quantity > 0
                    ? "bg-yellow-50"
                    : "bg-red-50"
                }`}
              >
                <View className="flex-row items-center gap-2">
                  <Ionicons
                    name={inventoryItem.quantity > 0 ? "checkmark-circle" : "alert-circle"}
                    size={20}
                    color={inventoryItem.quantity > 0 ? "#16a34a" : "#dc2626"}
                  />
                  <Text
                    className={`font-semibold ${
                      inventoryItem.quantity > 5
                        ? "text-green-700"
                        : inventoryItem.quantity > 0
                        ? "text-yellow-700"
                        : "text-red-700"
                    }`}
                  >
                    {inventoryItem.quantity > 0 ? "In Stock" : "Out of Stock"}
                  </Text>
                </View>
                <Text
                  className={`font-bold ${
                    inventoryItem.quantity > 5
                      ? "text-green-700"
                      : inventoryItem.quantity > 0
                      ? "text-yellow-700"
                      : "text-red-700"
                  }`}
                >
                  {inventoryItem.quantity} available
                </Text>
              </View>
            )}

            <Text className="text-gray-600 text-sm font-medium mb-2">Price *</Text>
            <View className="flex-row items-center bg-gray-100 rounded-xl px-4">
              <Text className="text-gray-500 text-lg font-medium">$</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="0"
                keyboardType="numeric"
                className="flex-1 py-3 px-2 text-gray-900 text-lg font-semibold"
                placeholderTextColor="#9ca3af"
              />
            </View>
            {inventoryItem && (
              <Text className="text-gray-400 text-xs mt-1 ml-1">
                Suggested: ${inventoryItem.price}
              </Text>
            )}

            <Text className="text-gray-600 text-sm font-medium mb-2 mt-4">Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any notes about this sale..."
              multiline
              numberOfLines={3}
              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900"
              placeholderTextColor="#9ca3af"
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Submit Button */}
        <View className="px-5 pt-6">
          <Pressable
            onPress={handleSubmit}
            className="bg-blue-600 rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-white text-lg font-bold">Complete Sale</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
