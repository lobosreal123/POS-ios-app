import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { usePOSStore } from "../state/posStore";
import { InventoryItem, iPhoneModels } from "../types/pos";
import { v4 as uuidv4 } from "uuid";

export default function AdminScreen() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const inventory = usePOSStore((s) => s.inventory);
  const verifyAdminPassword = usePOSStore((s) => s.verifyAdminPassword);
  const addInventoryItem = usePOSStore((s) => s.addInventoryItem);
  const updateInventoryItem = usePOSStore((s) => s.updateInventoryItem);
  const deleteInventoryItem = usePOSStore((s) => s.deleteInventoryItem);

  // Add item form state
  const [selectedModel, setSelectedModel] = useState("");
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [condition, setCondition] = useState<"New" | "Refurbished" | "Used">("New");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const selectedDevice = iPhoneModels.find((d) => d.model === selectedModel);

  const handleLogin = () => {
    if (verifyAdminPassword(passwordInput)) {
      setIsAuthenticated(true);
      setPasswordInput("");
    } else {
      Alert.alert("Access Denied", "Incorrect password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  const resetForm = () => {
    setSelectedModel("");
    setSelectedStorage("");
    setSelectedColor("");
    setCondition("New");
    setQuantity("");
    setPrice("");
  };

  const handleAddItem = () => {
    if (!selectedModel || !selectedStorage || !selectedColor) {
      Alert.alert("Required Fields", "Please select model, storage, and color");
      return;
    }
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) < 1) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity");
      return;
    }
    if (!price || isNaN(Number(price)) || Number(price) < 1) {
      Alert.alert("Invalid Price", "Please enter a valid price");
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
    resetForm();
  };

  const handleUpdateQuantity = (item: InventoryItem, delta: number) => {
    const newQuantity = item.quantity + delta;
    if (newQuantity < 0) return;
    updateInventoryItem(item.id, { quantity: newQuantity });
  };

  const handleDelete = (item: InventoryItem) => {
    Alert.alert("Delete Item", "Remove this item from inventory?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteInventoryItem(item.id),
      },
    ]);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getTotalInventoryValue = () => {
    return inventory.reduce((acc, item) => acc + item.price * item.quantity, 0);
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
            Enter password to manage inventory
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
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-5 pt-12 pb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-3xl font-bold text-gray-900">Admin Panel</Text>
          <Text className="text-base text-gray-500 mt-1">Inventory Management</Text>
        </View>
        <Pressable
          onPress={handleLogout}
          className="w-11 h-11 bg-red-50 rounded-full items-center justify-center"
        >
          <Ionicons name="log-out-outline" size={22} color="#dc2626" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Stats */}
        <View className="px-5 mt-4">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-orange-600 rounded-2xl p-4">
              <View className="w-10 h-10 bg-orange-500 rounded-xl items-center justify-center mb-3">
                <Ionicons name="cube" size={22} color="white" />
              </View>
              <Text className="text-orange-100 text-sm font-medium">Total Items</Text>
              <Text className="text-white text-2xl font-bold mt-1">
                {inventory.reduce((acc, item) => acc + item.quantity, 0)}
              </Text>
            </View>

            <View className="flex-1 bg-green-600 rounded-2xl p-4">
              <View className="w-10 h-10 bg-green-500 rounded-xl items-center justify-center mb-3">
                <Ionicons name="cash" size={22} color="white" />
              </View>
              <Text className="text-green-100 text-sm font-medium">Total Value</Text>
              <Text className="text-white text-2xl font-bold mt-1">
                {formatCurrency(getTotalInventoryValue())}
              </Text>
            </View>
          </View>
        </View>

        {/* Add Button */}
        <View className="px-5 mt-5">
          <Pressable
            onPress={() => setShowAddModal(true)}
            className="bg-gray-900 rounded-2xl p-4 flex-row items-center justify-center active:opacity-80"
          >
            <Ionicons name="add-circle" size={22} color="white" />
            <Text className="text-white text-lg font-semibold ml-2">
              Add Inventory Item
            </Text>
          </Pressable>
        </View>

        {/* Inventory List */}
        <View className="px-5 mt-5">
          <Text className="text-xl font-bold text-gray-900 mb-3">Current Inventory</Text>

          {inventory.length === 0 ? (
            <View className="bg-white rounded-2xl p-8 items-center">
              <Ionicons name="cube-outline" size={48} color="#d1d5db" />
              <Text className="text-gray-400 mt-3 text-center">
                No inventory items yet
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {inventory.map((item) => (
                <View key={item.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-gray-900 font-bold text-lg">
                        {item.model}
                      </Text>
                      <Text className="text-gray-600 mt-1">
                        {item.storage} • {item.color}
                      </Text>
                      <View
                        className={`self-start mt-2 px-2 py-1 rounded ${
                          item.condition === "New"
                            ? "bg-green-100"
                            : item.condition === "Refurbished"
                            ? "bg-blue-100"
                            : "bg-orange-100"
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            item.condition === "New"
                              ? "text-green-700"
                              : item.condition === "Refurbished"
                              ? "text-blue-700"
                              : "text-orange-700"
                          }`}
                        >
                          {item.condition}
                        </Text>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => handleDelete(item)}
                      className="p-2 bg-red-50 rounded-lg"
                    >
                      <Ionicons name="trash-outline" size={18} color="#dc2626" />
                    </Pressable>
                  </View>

                  <View className="pt-3 border-t border-gray-100 flex-row items-center justify-between">
                    <View>
                      <Text className="text-gray-400 text-xs">PRICE</Text>
                      <Text className="text-gray-900 font-bold text-lg mt-0.5">
                        {formatCurrency(item.price)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-3">
                      <Pressable
                        onPress={() => handleUpdateQuantity(item, -1)}
                        className="w-9 h-9 bg-gray-100 rounded-lg items-center justify-center active:bg-gray-200"
                      >
                        <Ionicons name="remove" size={20} color="#374151" />
                      </Pressable>
                      <View className="px-4 py-2 bg-gray-100 rounded-lg min-w-16 items-center">
                        <Text className="text-gray-400 text-xs">QTY</Text>
                        <Text className="text-gray-900 font-bold text-xl">
                          {item.quantity}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleUpdateQuantity(item, 1)}
                        className="w-9 h-9 bg-gray-100 rounded-lg items-center justify-center active:bg-gray-200"
                      >
                        <Ionicons name="add" size={20} color="#374151" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Item Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Add Inventory</Text>
            <Pressable
              onPress={() => {
                setShowAddModal(false);
                resetForm();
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
                onPress={handleAddItem}
                className="bg-orange-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
              >
                <Text className="text-white text-lg font-bold">Add to Inventory</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
