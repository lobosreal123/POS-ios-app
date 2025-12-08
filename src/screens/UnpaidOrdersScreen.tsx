import React from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function UnpaidOrdersScreen() {
  const navigation = useNavigation<NavigationProp>();
  const getUnpaidSales = usePOSStore((s) => s.getUnpaidSales);
  const getBuyerById = usePOSStore((s) => s.getBuyerById);

  const unpaidSales = getUnpaidSales();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-5 pt-5">
          {/* Summary Card */}
          <View className="bg-red-600 rounded-2xl p-5 mb-5">
            <View className="flex-row items-center mb-2">
              <View className="w-12 h-12 bg-red-500 rounded-full items-center justify-center">
                <Ionicons name="alert-circle" size={24} color="white" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-red-100 text-sm font-medium">Total Unpaid</Text>
                <Text className="text-white text-2xl font-bold mt-1">
                  {unpaidSales.length} {unpaidSales.length === 1 ? "Order" : "Orders"}
                </Text>
              </View>
            </View>
            <View className="h-px bg-red-500 my-3" />
            <View className="flex-row items-center justify-between">
              <Text className="text-red-100 text-sm font-medium">Total Amount Due</Text>
              <Text className="text-white text-xl font-bold">
                {formatCurrency(
                  unpaidSales.reduce((acc, sale) => acc + (sale.amountDue || 0), 0)
                )}
              </Text>
            </View>
          </View>

          {/* Unpaid Orders List */}
          <Text className="text-xl font-bold text-gray-900 mb-3">Unpaid Orders</Text>

          {unpaidSales.length === 0 ? (
            <View className="bg-white rounded-2xl p-8 items-center">
              <Ionicons name="checkmark-circle" size={64} color="#10b981" />
              <Text className="text-gray-900 font-bold text-lg mt-4">All Paid!</Text>
              <Text className="text-gray-500 mt-2 text-center">
                No unpaid or partially paid orders
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {unpaidSales.map((sale) => {
                const buyer = getBuyerById(sale.buyerId);
                const amountDue = sale.amountDue || 0;
                const amountPaid = sale.amountPaid || 0;
                const totalAmount = sale.totalAmount || sale.price;
                const isPartial = sale.paymentStatus === "partial";

                return (
                  <Pressable
                    key={sale.id}
                    onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                    className="bg-white rounded-2xl p-4 active:opacity-80"
                  >
                    {/* Header */}
                    <View className="flex-row items-start justify-between mb-3">
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2 mb-2">
                          <View
                            className={`px-2 py-1 rounded ${
                              isPartial ? "bg-yellow-100" : "bg-red-100"
                            }`}
                          >
                            <Text
                              className={`text-xs font-semibold ${
                                isPartial ? "text-yellow-700" : "text-red-700"
                              }`}
                            >
                              {isPartial ? "Partial Payment" : "Unpaid"}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-gray-900 font-bold text-lg">
                          {sale.buyerName}
                        </Text>
                        {buyer && (
                          <Text className="text-gray-500 text-sm">{buyer.phone}</Text>
                        )}
                        <Text className="text-gray-600 text-sm mt-1">
                          {formatDate(sale.saleDate)} • {sale.saleTime}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
                    </View>

                    {/* Items Summary */}
                    {sale.items && sale.items.length > 0 && (
                      <View className="mb-3">
                        <Text className="text-gray-600 text-sm mb-1">Items:</Text>
                        {sale.items.slice(0, 2).map((item) => (
                          <Text key={item.id} className="text-gray-700 text-sm">
                            • {item.name} x{item.quantity}
                          </Text>
                        ))}
                        {sale.items.length > 2 && (
                          <Text className="text-gray-500 text-sm">
                            +{sale.items.length - 2} more {sale.items.length - 2 === 1 ? "item" : "items"}
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Payment Info */}
                    <View className="pt-3 border-t border-gray-100">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-gray-600 text-sm">Total Amount:</Text>
                        <Text className="text-gray-900 font-bold">
                          {formatCurrency(totalAmount)}
                        </Text>
                      </View>
                      {isPartial && (
                        <View className="flex-row items-center justify-between mb-2">
                          <Text className="text-gray-600 text-sm">Paid:</Text>
                          <Text className="text-green-600 font-semibold">
                            {formatCurrency(amountPaid)}
                          </Text>
                        </View>
                      )}
                      <View className="flex-row items-center justify-between">
                        <Text className="text-gray-900 font-semibold">Amount Due:</Text>
                        <Text className="text-red-600 font-bold text-lg">
                          {formatCurrency(amountDue)}
                        </Text>
                      </View>
                    </View>

                    {/* Cashier Info */}
                    {sale.cashierName && (
                      <View className="mt-3 pt-3 border-t border-gray-100">
                        <Text className="text-gray-500 text-xs">
                          Cashier: {sale.cashierName}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
