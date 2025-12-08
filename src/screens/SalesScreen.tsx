import React, { useState, useMemo } from "react";
import { View, Text, TextInput, Pressable, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";
import { formatCurrency } from "../utils/currency";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SalesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const sales = usePOSStore((s) => s.sales);
  const currency = usePOSStore((s) => s.currency);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSales = useMemo(() => {
    if (!searchQuery) return sales;
    const query = searchQuery.toLowerCase();
    return sales.filter((s) => {
      // Search in basic info
      if (
        s.deviceModel.toLowerCase().includes(query) ||
        s.buyerName.toLowerCase().includes(query) ||
        s.imei.includes(query) ||
        (s.imei2 && s.imei2.includes(query)) ||
        (s.cashierName && s.cashierName.toLowerCase().includes(query))
      ) {
        return true;
      }

      // Search in all cart items (for multi-item sales)
      if (s.items && s.items.length > 0) {
        return s.items.some((item) => {
          if (item.type === "device" && item.details) {
            return (
              item.name.toLowerCase().includes(query) ||
              (item.details.imei && item.details.imei.includes(query)) ||
              (item.details.imei2 && item.details.imei2.includes(query)) ||
              (item.details.serialNumber && item.details.serialNumber.includes(query))
            );
          }
          return false;
        });
      }

      return false;
    });
  }, [sales, searchQuery]);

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
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-5 pt-12 pb-3">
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
            placeholder="Search by model, buyer, cashier, or IMEI..."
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
                {daySales.map((sale, index) => {
                  const deviceItems = sale.items?.filter((item) => item.type === "device") || [];
                  const hasMultipleDevices = deviceItems.length > 1;

                  return (
                    <Pressable
                      key={sale.id}
                      onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                      className={`p-4 active:bg-gray-50 ${
                        index < daySales.length - 1 ? "border-b border-gray-100" : ""
                      }`}
                    >
                      <View className="flex-row items-start">
                        <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center">
                          <Ionicons name="phone-portrait-outline" size={24} color="#374151" />
                        </View>
                        <View className="flex-1 ml-3">
                          {/* Main device or first device */}
                          <Text className="text-gray-900 font-semibold" numberOfLines={1}>
                            {hasMultipleDevices
                              ? `${deviceItems.length} Devices`
                              : sale.deviceModel}
                          </Text>
                          <Text className="text-gray-500 text-sm mt-0.5">
                            {sale.buyerName} • {sale.saleTime.slice(0, 5)}
                          </Text>

                          {/* Cashier info */}
                          {sale.cashierName && (
                            <Text className="text-gray-400 text-xs mt-0.5">
                              By: {sale.cashierName}
                            </Text>
                          )}

                          {/* Show all devices with full IMEI */}
                          {hasMultipleDevices ? (
                            <View className="mt-2">
                              {deviceItems.map((device, idx) => (
                                <View key={idx} className="bg-gray-50 rounded p-2 mb-1.5">
                                  <Text className="text-gray-700 text-xs font-semibold">
                                    {idx + 1}. {device.name}
                                  </Text>
                                  {device.details?.imei && (
                                    <Text className="text-gray-600 text-xs font-mono mt-0.5">
                                      IMEI: {device.details.imei}
                                    </Text>
                                  )}
                                  {device.details?.imei2 && (
                                    <Text className="text-gray-600 text-xs font-mono">
                                      IMEI2: {device.details.imei2}
                                    </Text>
                                  )}
                                  {device.details?.serialNumber && (
                                    <Text className="text-gray-600 text-xs font-mono">
                                      Serial: {device.details.serialNumber}
                                    </Text>
                                  )}
                                </View>
                              ))}
                            </View>
                          ) : (
                            <View className="mt-2 bg-gray-50 rounded p-2">
                              {sale.imei && (
                                <Text className="text-gray-600 text-xs font-mono mb-0.5">
                                  IMEI: {sale.imei}
                                </Text>
                              )}
                              {sale.imei2 && (
                                <Text className="text-gray-600 text-xs font-mono mb-0.5">
                                  IMEI2: {sale.imei2}
                                </Text>
                              )}
                              {sale.serialNumber && (
                                <Text className="text-gray-600 text-xs font-mono">
                                  Serial: {sale.serialNumber}
                                </Text>
                              )}
                            </View>
                          )}
                        </View>
                        <View className="items-end ml-2">
                          <Text className="text-gray-900 font-bold">
                            {formatCurrency(sale.totalAmount || sale.price, currency)}
                          </Text>
                          {sale.paymentStatus && (
                            <View
                              className={`mt-1 px-2 py-0.5 rounded ${
                                sale.paymentStatus === "paid"
                                  ? "bg-green-100"
                                  : sale.paymentStatus === "partial"
                                  ? "bg-yellow-100"
                                  : "bg-red-100"
                              }`}
                            >
                              <Text
                                className={`text-xs font-medium ${
                                  sale.paymentStatus === "paid"
                                    ? "text-green-700"
                                    : sale.paymentStatus === "partial"
                                    ? "text-yellow-700"
                                    : "text-red-700"
                                }`}
                              >
                                {sale.paymentStatus === "paid"
                                  ? "Paid"
                                  : sale.paymentStatus === "partial"
                                  ? "Partial"
                                  : "Unpaid"}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
