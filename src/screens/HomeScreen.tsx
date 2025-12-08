import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList, TabParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";
import { CompositeNavigationProp } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";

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

  const todaysSales = getTodaysSales();
  const todaysRevenue = getTodaysRevenue();
  const totalRevenue = getTotalRevenue();
  const unpaidSales = getUnpaidSales();

  const recentSales = sales.slice(0, 5);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-5 pt-12 pb-3">
        <Text className="text-3xl font-bold text-gray-900">APPLE BAZAAR</Text>
        <Text className="text-base text-gray-500 mt-1">Point of Sale</Text>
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
              <Text className="text-blue-100 text-sm font-medium">Today</Text>
              <Text className="text-white text-2xl font-bold mt-1">
                {todaysSales.length}
              </Text>
              <Text className="text-blue-200 text-xs mt-1">
                {formatCurrency(todaysRevenue)}
              </Text>
            </View>

            {/* Total Sales Card */}
            <View className="flex-1 bg-emerald-600 rounded-2xl p-4">
              <View className="w-10 h-10 bg-emerald-500 rounded-xl items-center justify-center mb-3">
                <Ionicons name="stats-chart" size={22} color="white" />
              </View>
              <Text className="text-emerald-100 text-sm font-medium">Total Sales</Text>
              <Text className="text-white text-2xl font-bold mt-1">
                {sales.length}
              </Text>
              <Text className="text-emerald-200 text-xs mt-1">
                {formatCurrency(totalRevenue)}
              </Text>
            </View>
          </View>

          {/* Customers Card */}
          <View className="bg-white rounded-2xl p-4 mt-3 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-purple-100 rounded-xl items-center justify-center">
              <Ionicons name="people" size={24} color="#9333ea" />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-gray-500 text-sm">Total Customers</Text>
              <Text className="text-gray-900 text-xl font-bold">{buyers.length}</Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate("Buyers")}
              className="px-4 py-2 bg-purple-50 rounded-xl"
            >
              <Text className="text-purple-600 font-semibold text-sm">View All</Text>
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
            <Text className="text-white text-lg font-semibold ml-3">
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
                  <Text className="text-white font-semibold text-base">
                    Unpaid Orders
                  </Text>
                  <Text className="text-red-100 text-sm">
                    {unpaidSales.length} {unpaidSales.length === 1 ? "order" : "orders"} pending
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={22} color="white" />
            </Pressable>
          )}

          {/* New Sale Button */}
          <Pressable
            onPress={() => navigation.navigate("NewSale")}
            className="bg-gray-900 rounded-2xl p-5 flex-row items-center justify-center active:opacity-80"
          >
            <Ionicons name="add-circle" size={24} color="white" />
            <Text className="text-white text-lg font-semibold ml-3">
              New Sale
            </Text>
          </Pressable>
        </View>

        {/* Recent Sales */}
        <View className="mt-8 px-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-gray-900">Recent Sales</Text>
            <Pressable onPress={() => navigation.navigate("Sales")}>
              <Text className="text-blue-600 font-semibold">See All</Text>
            </Pressable>
          </View>

          {recentSales.length === 0 ? (
            <View className="bg-white rounded-2xl p-8 items-center">
              <Ionicons name="receipt-outline" size={48} color="#d1d5db" />
              <Text className="text-gray-400 mt-3 text-center">
                No sales yet. Tap New Sale to get started.
              </Text>
            </View>
          ) : (
            <View className="bg-white rounded-2xl overflow-hidden shadow-sm">
              {recentSales.map((sale, index) => (
                <Pressable
                  key={sale.id}
                  onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                  className={`p-4 flex-row items-center active:bg-gray-50 ${
                    index < recentSales.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center">
                    <Ionicons name="phone-portrait-outline" size={24} color="#374151" />
                  </View>
                  <View className="flex-1 ml-3">
                    <Text className="text-gray-900 font-semibold" numberOfLines={1}>
                      {sale.deviceModel}
                    </Text>
                    <Text className="text-gray-500 text-sm mt-0.5">
                      {sale.buyerName} • {format(new Date(sale.saleDate), "MMM d")}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-gray-900 font-bold">
                      {formatCurrency(sale.totalAmount || sale.price)}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-0.5">
                      {sale.storage}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
