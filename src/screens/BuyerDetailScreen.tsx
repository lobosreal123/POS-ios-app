import React from "react";
import { View, Text, ScrollView, Pressable, Alert, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type BuyerDetailRouteProp = RouteProp<RootStackParamList, "BuyerDetail">;

export default function BuyerDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<BuyerDetailRouteProp>();
  const { buyerId } = route.params;

  const buyers = usePOSStore((s) => s.buyers);
  const sales = usePOSStore((s) => s.sales);
  const deleteBuyer = usePOSStore((s) => s.deleteBuyer);

  const buyer = buyers.find((b) => b.id === buyerId);
  const buyerSales = sales.filter((s) => s.buyerId === buyerId);

  const totalSpent = buyerSales.reduce((acc, s) => acc + s.price, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleCall = () => {
    if (buyer?.phone) {
      Linking.openURL(`tel:${buyer.phone}`);
    }
  };

  const handleEmail = () => {
    if (buyer?.email) {
      Linking.openURL(`mailto:${buyer.email}`);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Customer",
      "Are you sure you want to delete this customer? Their purchase history will remain but they will no longer be linked.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteBuyer(buyerId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!buyer) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Ionicons name="alert-circle-outline" size={48} color="#d1d5db" />
        <Text className="text-gray-400 mt-3">Customer not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Profile Card */}
      <View className="mx-5 mt-5 bg-white rounded-2xl p-5 shadow-sm items-center">
        <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center">
          <Text className="text-blue-600 font-bold text-3xl">
            {buyer.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text className="text-2xl font-bold text-gray-900 mt-4">{buyer.name}</Text>
        <Text className="text-gray-500 mt-1">
          Customer since {format(new Date(buyer.createdAt), "MMMM yyyy")}
        </Text>

        {/* Action Buttons */}
        <View className="flex-row mt-5 gap-3">
          <Pressable
            onPress={handleCall}
            className="flex-1 flex-row items-center justify-center py-3 bg-green-50 rounded-xl active:opacity-80"
          >
            <Ionicons name="call" size={18} color="#16a34a" />
            <Text className="text-green-600 font-semibold ml-2">Call</Text>
          </Pressable>
          {buyer.email && (
            <Pressable
              onPress={handleEmail}
              className="flex-1 flex-row items-center justify-center py-3 bg-blue-50 rounded-xl active:opacity-80"
            >
              <Ionicons name="mail" size={18} color="#2563eb" />
              <Text className="text-blue-600 font-semibold ml-2">Email</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Stats */}
      <View className="mx-5 mt-4 flex-row gap-3">
        <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
          <Text className="text-gray-400 text-sm">Purchases</Text>
          <Text className="text-2xl font-bold text-gray-900 mt-1">{buyerSales.length}</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
          <Text className="text-gray-400 text-sm">Total Spent</Text>
          <Text className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(totalSpent)}
          </Text>
        </View>
      </View>

      {/* Contact Info */}
      <View className="mx-5 mt-4 bg-white rounded-2xl p-5 shadow-sm">
        <Text className="text-lg font-bold text-gray-900 mb-4">Contact Information</Text>

        <View className="flex-row items-center mb-4">
          <View className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
            <Ionicons name="call-outline" size={20} color="#6b7280" />
          </View>
          <View className="ml-3">
            <Text className="text-gray-400 text-xs">Phone</Text>
            <Text className="text-gray-900 font-medium">{buyer.phone}</Text>
          </View>
        </View>

        {buyer.email && (
          <View className="flex-row items-center mb-4">
            <View className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
              <Ionicons name="mail-outline" size={20} color="#6b7280" />
            </View>
            <View className="ml-3">
              <Text className="text-gray-400 text-xs">Email</Text>
              <Text className="text-gray-900 font-medium">{buyer.email}</Text>
            </View>
          </View>
        )}

        {buyer.address && (
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
              <Ionicons name="location-outline" size={20} color="#6b7280" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-gray-400 text-xs">Address</Text>
              <Text className="text-gray-900 font-medium">{buyer.address}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Purchase History */}
      <View className="mx-5 mt-4">
        <Text className="text-lg font-bold text-gray-900 mb-3">Purchase History</Text>

        {buyerSales.length === 0 ? (
          <View className="bg-white rounded-2xl p-6 items-center shadow-sm">
            <Ionicons name="receipt-outline" size={40} color="#d1d5db" />
            <Text className="text-gray-400 mt-2">No purchases yet</Text>
          </View>
        ) : (
          <View className="bg-white rounded-2xl overflow-hidden shadow-sm">
            {buyerSales.map((sale, index) => (
              <Pressable
                key={sale.id}
                onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                className={`p-4 flex-row items-center active:bg-gray-50 ${
                  index < buyerSales.length - 1 ? "border-b border-gray-100" : ""
                }`}
              >
                <View className="w-11 h-11 bg-gray-100 rounded-xl items-center justify-center">
                  <Ionicons name="phone-portrait-outline" size={20} color="#374151" />
                </View>
                <View className="flex-1 ml-3">
                  <Text className="text-gray-900 font-semibold" numberOfLines={1}>
                    {sale.deviceModel}
                  </Text>
                  <Text className="text-gray-500 text-sm mt-0.5">
                    {format(new Date(sale.saleDate), "MMM d, yyyy")}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-gray-900 font-bold">
                    {formatCurrency(sale.price)}
                  </Text>
                  <Text className="text-gray-400 text-xs mt-0.5">{sale.storage}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Delete Button */}
      <View className="mx-5 mt-6">
        <Pressable
          onPress={handleDelete}
          className="bg-red-50 rounded-2xl py-4 items-center active:opacity-80"
        >
          <Text className="text-red-600 font-semibold">Delete Customer</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
