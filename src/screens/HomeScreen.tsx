import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore, PendingCartItem } from "../state/posStore";
import { RootStackParamList, TabParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";
import { CompositeNavigationProp } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { formatCurrency } from "../utils/currency";

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();

  const sales = usePOSStore((s) => s.sales);
  const buyers = usePOSStore((s) => s.buyers);
  const getTodaysSales = usePOSStore((s) => s.getTodaysSales);
  const getTodaysRevenue = usePOSStore((s) => s.getTodaysRevenue);
  const getTotalRevenue = usePOSStore((s) => s.getTotalRevenue);
  const getUnpaidSales = usePOSStore((s) => s.getUnpaidSales);
  const currency = usePOSStore((s) => s.currency);
  const inventory = usePOSStore((s) => s.inventory);
  const setPendingCartItem = usePOSStore((s) => s.setPendingCartItem);
  const setPendingCartItems = usePOSStore((s) => s.setPendingCartItems);
  const appStoreName = usePOSStore((s) => s.appStoreName);

  // State for selected items with quantities
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: number }>({});

  const todaysSales = getTodaysSales();
  const todaysRevenue = getTodaysRevenue();
  const totalRevenue = getTotalRevenue();
  const unpaidSales = getUnpaidSales();

  const recentSales = sales.slice(0, 6);
  const availableDevices = inventory.filter((item) => item.quantity > 0).slice(0, 6);

  const handleDeviceClick = (device: any) => {
    // Set the pending cart item
    setPendingCartItem(device);
    // Navigate to cashier login (which will then go to POS)
    navigation.navigate("CashierLogin");
  };

  const increaseQuantity = (deviceId: string, maxQty: number) => {
    setSelectedItems((prev) => {
      const currentQty = prev[deviceId] || 0;
      if (currentQty < maxQty) {
        return { ...prev, [deviceId]: currentQty + 1 };
      }
      return prev;
    });
  };

  const decreaseQuantity = (deviceId: string) => {
    setSelectedItems((prev) => {
      const currentQty = prev[deviceId] || 0;
      if (currentQty > 0) {
        const newQty = currentQty - 1;
        if (newQty === 0) {
          const { [deviceId]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [deviceId]: newQty };
      }
      return prev;
    });
  };

  const handleAddToCart = () => {
    const items: PendingCartItem[] = [];

    Object.keys(selectedItems).forEach((deviceId) => {
      const device = inventory.find((item) => item.id === deviceId);
      if (device && selectedItems[deviceId] > 0) {
        items.push({
          item: device,
          quantity: selectedItems[deviceId],
        });
      }
    });

    if (items.length > 0) {
      setPendingCartItems(items);
      setSelectedItems({});
      navigation.navigate("CashierLogin");
    }
  };

  const getTotalSelectedItems = () => {
    return Object.values(selectedItems).reduce((sum, qty) => sum + qty, 0);
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-5 pt-12 pb-3">
        <Text style={{ fontFamily: "Inter_700Bold" }} className="text-3xl text-gray-900">
          {appStoreName}
        </Text>
        <Text style={{ fontFamily: "Inter_500Medium" }} className="text-base text-gray-500 mt-1">
          Point of Sale
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Quick Stats */}
        <View className="px-5 mt-4">
          <View className="flex-row gap-3">
            {/* Today's Sales Card */}
            <View className="flex-1 bg-blue-600 rounded-2xl p-4">
              <View className="w-10 h-10 bg-blue-500 rounded-xl items-center justify-center mb-3">
                <Ionicons name="today-outline" size={22} color="white" />
              </View>
              <Text style={{ fontFamily: "Inter_500Medium" }} className="text-blue-100 text-sm">
                Today
              </Text>
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-2xl mt-1">
                {todaysSales.length}
              </Text>
              <Text style={{ fontFamily: "Inter_400Regular" }} className="text-blue-200 text-xs mt-1">
                {formatCurrency(todaysRevenue, currency)}
              </Text>
            </View>

            {/* Total Sales Card */}
            <View className="flex-1 bg-emerald-600 rounded-2xl p-4">
              <View className="w-10 h-10 bg-emerald-500 rounded-xl items-center justify-center mb-3">
                <Ionicons name="stats-chart" size={22} color="white" />
              </View>
              <Text style={{ fontFamily: "Inter_500Medium" }} className="text-emerald-100 text-sm">
                Total Sales
              </Text>
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-2xl mt-1">
                {sales.length}
              </Text>
              <Text style={{ fontFamily: "Inter_400Regular" }} className="text-emerald-200 text-xs mt-1">
                {formatCurrency(totalRevenue, currency)}
              </Text>
            </View>
          </View>

          {/* Customers Card */}
          <View className="bg-white rounded-2xl p-4 mt-3 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-purple-100 rounded-xl items-center justify-center">
              <Ionicons name="people" size={24} color="#9333ea" />
            </View>
            <View className="ml-4 flex-1">
              <Text style={{ fontFamily: "Inter_400Regular" }} className="text-gray-500 text-sm">
                Total Customers
              </Text>
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-gray-900 text-xl">
                {buyers.length}
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate("Buyers")}
              className="px-4 py-2 bg-purple-50 rounded-xl"
            >
              <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-purple-600 text-sm">
                View All
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="px-5 mt-6 gap-3">
          {/* Cashier POS Button */}
          <Pressable
            onPress={() => navigation.navigate("CashierLogin")}
            className="bg-blue-600 rounded-2xl p-5 flex-row items-center justify-center active:opacity-80"
          >
            <Ionicons name="cart" size={24} color="white" />
            <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-lg ml-3">
              Cashier POS
            </Text>
          </Pressable>

          {/* Unpaid Orders Button */}
          {unpaidSales.length > 0 && (
            <Pressable
              onPress={() => navigation.navigate("UnpaidOrders")}
              className="bg-red-600 rounded-2xl p-4 flex-row items-center justify-between active:opacity-80"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-red-500 rounded-full items-center justify-center">
                  <Ionicons name="alert-circle" size={22} color="white" />
                </View>
                <View className="ml-3">
                  <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-base">
                    Unpaid Orders
                  </Text>
                  <Text style={{ fontFamily: "Inter_400Regular" }} className="text-red-100 text-sm">
                    {unpaidSales.length} {unpaidSales.length === 1 ? "order" : "orders"} pending
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={22} color="white" />
            </Pressable>
          )}
        </View>

        {/* Recent Sales & Available Devices - Two Column Layout */}
        <View className="mt-8 px-5 flex-row gap-3">
          {/* Recent Sales - Left Column */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-lg text-gray-900">
                Recent Sales
              </Text>
              <Pressable onPress={() => navigation.navigate("Sales")}>
                <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-blue-600 text-sm">
                  See All
                </Text>
              </Pressable>
            </View>

            {recentSales.length === 0 ? (
              <View className="bg-white rounded-2xl p-6 items-center">
                <Ionicons name="receipt-outline" size={40} color="#d1d5db" />
                <Text style={{ fontFamily: "Inter_400Regular" }} className="text-gray-400 mt-2 text-center text-xs">
                  No sales yet
                </Text>
              </View>
            ) : (
              <View className="bg-white rounded-2xl overflow-hidden shadow-sm">
                {recentSales.map((sale, index) => (
                  <Pressable
                    key={sale.id}
                    onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                    className={`p-3 active:bg-gray-50 ${
                      index < recentSales.length - 1 ? "border-b border-gray-100" : ""
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center">
                        <Ionicons name="phone-portrait-outline" size={20} color="#374151" />
                      </View>
                      <View className="flex-1 ml-2">
                        <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-gray-900 text-sm" numberOfLines={1}>
                          {sale.deviceModel}
                        </Text>
                        <Text style={{ fontFamily: "Inter_400Regular" }} className="text-gray-500 text-xs mt-0.5" numberOfLines={1}>
                          {sale.buyerName}
                        </Text>
                      </View>
                    </View>
                    <View className="mt-2">
                      <Text style={{ fontFamily: "Inter_700Bold" }} className="text-gray-900 text-sm">
                        {formatCurrency(sale.totalAmount || sale.price, currency)}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Available Devices - Right Column */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-lg text-gray-900">
                In Stock
              </Text>
              <Pressable onPress={() => navigation.navigate("Admin")}>
                <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-blue-600 text-sm">
                  Manage
                </Text>
              </Pressable>
            </View>

            {availableDevices.length === 0 ? (
              <View className="bg-white rounded-2xl p-6 items-center">
                <Ionicons name="cube-outline" size={40} color="#d1d5db" />
                <Text style={{ fontFamily: "Inter_400Regular" }} className="text-gray-400 mt-2 text-center text-xs">
                  No devices in stock
                </Text>
              </View>
            ) : (
              <View className="bg-white rounded-2xl overflow-hidden shadow-sm">
                {availableDevices.map((device, index) => {
                  const selectedQty = selectedItems[device.id] || 0;
                  return (
                    <View
                      key={device.id}
                      className={`p-3 ${
                        index < availableDevices.length - 1 ? "border-b border-gray-100" : ""
                      }`}
                    >
                      <View className="flex-row items-center">
                        <View className="w-10 h-10 bg-emerald-100 rounded-lg items-center justify-center">
                          <Ionicons name="checkmark-circle" size={20} color="#059669" />
                        </View>
                        <View className="flex-1 ml-2">
                          <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-gray-900 text-sm" numberOfLines={1}>
                            {device.model}
                          </Text>
                          <Text style={{ fontFamily: "Inter_400Regular" }} className="text-gray-500 text-xs mt-0.5" numberOfLines={1}>
                            {device.storage} • {device.color}
                          </Text>
                        </View>
                      </View>
                      <View className="mt-2 flex-row items-center justify-between">
                        <View>
                          <Text style={{ fontFamily: "Inter_700Bold" }} className="text-emerald-600 text-xs">
                            Available: {device.quantity}
                          </Text>
                          <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-gray-900 text-xs mt-0.5">
                            {formatCurrency(device.price, currency)}
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <Pressable
                            onPress={() => decreaseQuantity(device.id)}
                            className="w-8 h-8 bg-gray-100 rounded-lg items-center justify-center active:bg-gray-200"
                            disabled={selectedQty === 0}
                          >
                            <Ionicons
                              name="remove"
                              size={16}
                              color={selectedQty === 0 ? "#d1d5db" : "#374151"}
                            />
                          </Pressable>
                          <View className="w-8 h-8 items-center justify-center">
                            <Text style={{ fontFamily: "Inter_700Bold" }} className="text-gray-900 text-sm">
                              {selectedQty}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => increaseQuantity(device.id, device.quantity)}
                            className="w-8 h-8 bg-blue-600 rounded-lg items-center justify-center active:bg-blue-700"
                            disabled={selectedQty >= device.quantity}
                          >
                            <Ionicons
                              name="add"
                              size={16}
                              color="white"
                            />
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Add to Cart Button */}
      {getTotalSelectedItems() > 0 && (
        <View className="absolute bottom-0 left-0 right-0 px-5 pb-6 bg-gradient-to-t from-gray-50">
          <Pressable
            onPress={handleAddToCart}
            className="bg-blue-600 rounded-2xl py-4 flex-row items-center justify-center shadow-lg active:opacity-80"
          >
            <Ionicons name="cart" size={24} color="white" />
            <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-lg ml-2">
              Add {getTotalSelectedItems()} {getTotalSelectedItems() === 1 ? "Item" : "Items"} to Cart
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
