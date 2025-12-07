import React, { useState, useMemo } from "react";
import { View, Text, TextInput, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SalesScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const sales = usePOSStore((s) => s.sales);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSales = useMemo(() => {
    if (!searchQuery) return sales;
    const query = searchQuery.toLowerCase();
    return sales.filter(
      (s) =>
        s.deviceModel.toLowerCase().includes(query) ||
        s.buyerName.toLowerCase().includes(query) ||
        s.imei.includes(query) ||
        (s.imei2 && s.imei2.includes(query))
    );
  }, [sales, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const groupedSales = useMemo(() => {
    const groups: { [key: string]: typeof sales } = {};
    filteredSales.forEach((sale) => {
      const date = sale.saleDate;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(sale);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredSales]);

  return (
    <View className="flex-1 bg-gray-50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3">
        <Text className="text-3xl font-bold text-gray-900">Sales History</Text>
        <Text className="text-base text-gray-500 mt-1">
          {sales.length} total sales
        </Text>
      </View>

      {/* Search */}
      <View className="px-5 mb-4">
        <View className="flex-row items-center bg-white rounded-xl px-4 shadow-sm">
          <Ionicons name="search" size={20} color="#9ca3af" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by model, buyer, or IMEI..."
            className="flex-1 py-3.5 px-3 text-gray-900"
            placeholderTextColor="#9ca3af"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#d1d5db" />
            </Pressable>
          )}
        </View>
      </View>

      {/* Sales List */}
      {groupedSales.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5">
          <Ionicons name="receipt-outline" size={64} color="#d1d5db" />
          <Text className="text-gray-400 text-lg mt-4 text-center">
            {searchQuery ? "No sales match your search" : "No sales recorded yet"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={groupedSales}
          keyExtractor={([date]) => date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item: [date, daySales] }) => (
            <View className="mb-4">
              {/* Date Header */}
              <View className="px-5 py-2">
                <Text className="text-sm font-semibold text-gray-500">
                  {format(new Date(date), "EEEE, MMMM d, yyyy")}
                </Text>
              </View>

              {/* Sales for this date */}
              <View className="mx-5 bg-white rounded-2xl overflow-hidden shadow-sm">
                {daySales.map((sale, index) => (
                  <Pressable
                    key={sale.id}
                    onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                    className={`p-4 flex-row items-center active:bg-gray-50 ${
                      index < daySales.length - 1 ? "border-b border-gray-100" : ""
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
                        {sale.buyerName} • {sale.saleTime.slice(0, 5)}
                      </Text>
                      <Text className="text-gray-400 text-xs mt-0.5">
                        IMEI: {sale.imei}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-gray-900 font-bold">
                        {formatCurrency(sale.price)}
                      </Text>
                      <View
                        className={`mt-1 px-2 py-0.5 rounded ${
                          sale.condition === "New"
                            ? "bg-green-100"
                            : sale.condition === "Refurbished"
                            ? "bg-blue-100"
                            : "bg-orange-100"
                        }`}
                      >
                        <Text
                          className={`text-xs font-medium ${
                            sale.condition === "New"
                              ? "text-green-700"
                              : sale.condition === "Refurbished"
                              ? "text-blue-700"
                              : "text-orange-700"
                          }`}
                        >
                          {sale.condition}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
