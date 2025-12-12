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
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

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
    <View className="flex-1 bg-slate-900">
      {/* Background Gradient */}
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <View className="px-5 pt-12 pb-3">
        <Text style={{ fontFamily: "Inter_700Bold" }} className="text-3xl text-white">
          {appStoreName}
        </Text>
        <Text style={{ fontFamily: "Inter_500Medium" }} className="text-base text-slate-400 mt-1">
          Point of Sale
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Quick Stats - Glass Cards */}
        <View className="px-5 mt-4">
          <View className="flex-row gap-3">
            {/* Today's Sales Card - Glass Effect */}
            <View className="flex-1 rounded-2xl overflow-hidden">
              <BlurView intensity={40} tint="dark" style={{ flex: 1, padding: 16, borderRadius: 16 }}>
                <View className="w-10 h-10 bg-blue-500/30 rounded-xl items-center justify-center mb-3">
                  <Ionicons name="today-outline" size={22} color="#60a5fa" />
                </View>
                <Text style={{ fontFamily: "Inter_500Medium" }} className="text-blue-300 text-sm">
                  Today
                </Text>
                <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-2xl mt-1">
                  {todaysSales.length}
                </Text>
                <Text style={{ fontFamily: "Inter_400Regular" }} className="text-blue-200/70 text-xs mt-1">
                  {formatCurrency(todaysRevenue, currency)}
                </Text>
              </BlurView>
            </View>

            {/* Unpaid Orders Card - Glass Effect */}
            <Pressable
              className="flex-1 rounded-2xl overflow-hidden"
              onPress={() => unpaidSales.length > 0 && navigation.navigate("UnpaidOrders")}
            >
              <BlurView intensity={40} tint="dark" style={{ flex: 1, padding: 16, borderRadius: 16 }}>
                <View className={`w-10 h-10 ${unpaidSales.length > 0 ? "bg-red-500/30" : "bg-emerald-500/30"} rounded-xl items-center justify-center mb-3`}>
                  <Ionicons name={unpaidSales.length > 0 ? "alert-circle" : "checkmark-circle"} size={22} color={unpaidSales.length > 0 ? "#f87171" : "#34d399"} />
                </View>
                <Text style={{ fontFamily: "Inter_500Medium" }} className={unpaidSales.length > 0 ? "text-red-300 text-sm" : "text-emerald-300 text-sm"}>
                  Unpaid Orders
                </Text>
                <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-2xl mt-1">
                  {unpaidSales.length}
                </Text>
                <Text style={{ fontFamily: "Inter_400Regular" }} className={unpaidSales.length > 0 ? "text-red-200/70 text-xs mt-1" : "text-emerald-200/70 text-xs mt-1"}>
                  {unpaidSales.length > 0
                    ? formatCurrency(unpaidSales.reduce((acc, sale) => acc + (sale.amountDue || sale.totalAmount || sale.price || 0), 0), currency) + " due"
                    : "All paid"}
                </Text>
              </BlurView>
            </Pressable>
          </View>

          {/* Customers Card - Glass Effect */}
          <View className="mt-3 rounded-2xl overflow-hidden">
            <BlurView intensity={30} tint="dark" style={{ flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 16 }}>
              <View className="w-12 h-12 bg-purple-500/30 rounded-xl items-center justify-center">
                <Ionicons name="people" size={24} color="#a78bfa" />
              </View>
              <View className="ml-4 flex-1">
                <Text style={{ fontFamily: "Inter_400Regular" }} className="text-slate-400 text-sm">
                  Total Customers
                </Text>
                <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-xl">
                  {buyers.length}
                </Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate("Buyers")}
                className="px-4 py-2 bg-purple-500/20 rounded-xl"
              >
                <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-purple-300 text-sm">
                  View All
                </Text>
              </Pressable>
            </BlurView>
          </View>
        </View>

        {/* Action Buttons - Glass Effect */}
        <View className="px-5 mt-6 gap-3">
          {/* Cashier POS Button */}
          <Pressable
            onPress={() => navigation.navigate("CashierLogin")}
            className="rounded-2xl overflow-hidden active:opacity-80"
          >
            <LinearGradient
              colors={["#3b82f6", "#2563eb"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 20, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center" }}
            >
              <Ionicons name="cart" size={24} color="white" />
              <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-lg ml-3">
                Cashier POS
              </Text>
            </LinearGradient>
          </Pressable>

          {/* Unpaid Orders Bar - Glass Effect */}
          {unpaidSales.length > 0 && (
            <Pressable
              onPress={() => navigation.navigate("UnpaidOrders")}
              className="rounded-2xl overflow-hidden active:opacity-80"
            >
              <LinearGradient
                colors={["#ef4444", "#dc2626"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 16, borderRadius: 16 }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center">
                      <Ionicons name="alert-circle" size={24} color="white" />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-base">
                        Unpaid Orders
                      </Text>
                      <Text style={{ fontFamily: "Inter_400Regular" }} className="text-red-100 text-sm">
                        {unpaidSales.length} {unpaidSales.length === 1 ? "order" : "orders"} • {unpaidSales.filter(s => s.paymentStatus === "partial").length} partial
                      </Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-lg">
                      {formatCurrency(
                        unpaidSales.reduce((acc, sale) => acc + (sale.amountDue || sale.totalAmount || sale.price || 0), 0),
                        currency
                      )}
                    </Text>
                    <Text style={{ fontFamily: "Inter_400Regular" }} className="text-red-200 text-xs">
                      Total Due
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-center mt-3 pt-3 border-t border-white/20">
                  <Ionicons name="arrow-forward-circle" size={18} color="white" />
                  <Text style={{ fontFamily: "Inter_500Medium" }} className="text-white text-sm ml-2">
                    Tap to view details & collect payments
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          )}
        </View>

        {/* Recent Sales & Available Devices - Two Column Layout */}
        <View className="mt-8 px-5 flex-row gap-3">
          {/* Recent Sales - Left Column */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-lg text-white">
                Recent Sales
              </Text>
              <Pressable onPress={() => navigation.navigate("Sales")}>
                <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-blue-400 text-sm">
                  See All
                </Text>
              </Pressable>
            </View>

            {recentSales.length === 0 ? (
              <View className="rounded-2xl overflow-hidden">
                <BlurView intensity={20} tint="dark" style={{ padding: 24, alignItems: "center", borderRadius: 16 }}>
                  <Ionicons name="receipt-outline" size={40} color="#475569" />
                  <Text style={{ fontFamily: "Inter_400Regular" }} className="text-slate-500 mt-2 text-center text-xs">
                    No sales yet
                  </Text>
                </BlurView>
              </View>
            ) : (
              <View className="rounded-2xl overflow-hidden">
                <BlurView intensity={20} tint="dark" style={{ borderRadius: 16, overflow: "hidden" }}>
                  {recentSales.map((sale, index) => (
                    <Pressable
                      key={sale.id}
                      onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                      className={`p-3 active:bg-white/5 ${
                        index < recentSales.length - 1 ? "border-b border-white/10" : ""
                      }`}
                    >
                      <View className="flex-row items-center">
                        <View className="w-10 h-10 bg-slate-700/50 rounded-lg items-center justify-center">
                          <Ionicons name="phone-portrait-outline" size={20} color="#94a3b8" />
                        </View>
                        <View className="flex-1 ml-2">
                          <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-sm" numberOfLines={1}>
                            {sale.deviceModel}
                          </Text>
                          <Text style={{ fontFamily: "Inter_400Regular" }} className="text-slate-400 text-xs mt-0.5" numberOfLines={1}>
                            {sale.buyerName}
                          </Text>
                        </View>
                      </View>
                      <View className="mt-2">
                        <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-sm">
                          {formatCurrency(sale.totalAmount || sale.price, currency)}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </BlurView>
              </View>
            )}
          </View>

          {/* Available Devices - Right Column */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-lg text-white">
                In Stock
              </Text>
              <Pressable onPress={() => navigation.navigate("Admin")}>
                <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-blue-400 text-sm">
                  Manage
                </Text>
              </Pressable>
            </View>

            {availableDevices.length === 0 ? (
              <View className="rounded-2xl overflow-hidden">
                <BlurView intensity={20} tint="dark" style={{ padding: 24, alignItems: "center", borderRadius: 16 }}>
                  <Ionicons name="cube-outline" size={40} color="#475569" />
                  <Text style={{ fontFamily: "Inter_400Regular" }} className="text-slate-500 mt-2 text-center text-xs">
                    No devices in stock
                  </Text>
                </BlurView>
              </View>
            ) : (
              <View className="rounded-2xl overflow-hidden">
                <BlurView intensity={20} tint="dark" style={{ borderRadius: 16, overflow: "hidden" }}>
                  {availableDevices.map((device, index) => {
                    const selectedQty = selectedItems[device.id] || 0;
                    return (
                      <View
                        key={device.id}
                        className={`p-3 ${
                          index < availableDevices.length - 1 ? "border-b border-white/10" : ""
                        }`}
                      >
                        <View className="flex-row items-center">
                          <View className="w-10 h-10 bg-emerald-500/20 rounded-lg items-center justify-center">
                            <Ionicons name="checkmark-circle" size={20} color="#34d399" />
                          </View>
                          <View className="flex-1 ml-2">
                            <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-sm" numberOfLines={1}>
                              {device.model}
                            </Text>
                            <Text style={{ fontFamily: "Inter_400Regular" }} className="text-slate-400 text-xs mt-0.5" numberOfLines={1}>
                              {device.storage} • {device.color}
                            </Text>
                          </View>
                        </View>
                        <View className="mt-2 flex-row items-center justify-between">
                          <View>
                            <Text style={{ fontFamily: "Inter_700Bold" }} className="text-emerald-400 text-xs">
                              Available: {device.quantity}
                            </Text>
                            <Text style={{ fontFamily: "Inter_600SemiBold" }} className="text-white text-xs mt-0.5">
                              {formatCurrency(device.price, currency)}
                            </Text>
                          </View>
                          <View className="flex-row items-center gap-2">
                            <Pressable
                              onPress={() => decreaseQuantity(device.id)}
                              className="w-8 h-8 bg-slate-700/50 rounded-lg items-center justify-center active:bg-slate-600"
                              disabled={selectedQty === 0}
                            >
                              <Ionicons
                                name="remove"
                                size={16}
                                color={selectedQty === 0 ? "#475569" : "#94a3b8"}
                              />
                            </Pressable>
                            <View className="w-8 h-8 items-center justify-center">
                              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-sm">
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
                </BlurView>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Add to Cart Button - Glass Effect */}
      {getTotalSelectedItems() > 0 && (
        <View className="absolute bottom-0 left-0 right-0 px-5 pb-6">
          <Pressable
            onPress={handleAddToCart}
            className="rounded-2xl overflow-hidden active:opacity-80"
          >
            <LinearGradient
              colors={["#3b82f6", "#1d4ed8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 16 }}
            >
              <Ionicons name="cart" size={24} color="white" />
              <Text style={{ fontFamily: "Inter_700Bold" }} className="text-white text-lg ml-2">
                Add {getTotalSelectedItems()} {getTotalSelectedItems() === 1 ? "Item" : "Items"} to Cart
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </View>
  );
}
