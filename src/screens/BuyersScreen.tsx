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

export default function BuyersScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const buyers = usePOSStore((s) => s.buyers);
  const sales = usePOSStore((s) => s.sales);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBuyers = useMemo(() => {
    if (!searchQuery) return buyers;
    const query = searchQuery.toLowerCase();
    return buyers.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        b.phone.includes(query) ||
        (b.email && b.email.toLowerCase().includes(query))
    );
  }, [buyers, searchQuery]);

  const getBuyerPurchaseCount = (buyerId: string) => {
    return sales.filter((s) => s.buyerId === buyerId).length;
  };

  const getBuyerTotalSpent = (buyerId: string) => {
    return sales
      .filter((s) => s.buyerId === buyerId)
      .reduce((acc, s) => acc + s.price, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <View className="flex-1 bg-gray-50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-3xl font-bold text-gray-900">Customers</Text>
          <Text className="text-base text-gray-500 mt-1">
            {buyers.length} total customers
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("AddBuyer")}
          className="w-11 h-11 bg-gray-900 rounded-full items-center justify-center"
        >
          <Ionicons name="add" size={24} color="white" />
        </Pressable>
      </View>

      {/* Search */}
      <View className="px-5 mb-4">
        <View className="flex-row items-center bg-white rounded-xl px-4 shadow-sm">
          <Ionicons name="search" size={20} color="#9ca3af" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, phone, or email..."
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

      {/* Buyers List */}
      {filteredBuyers.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5">
          <Ionicons name="people-outline" size={64} color="#d1d5db" />
          <Text className="text-gray-400 text-lg mt-4 text-center">
            {searchQuery ? "No customers match your search" : "No customers yet"}
          </Text>
          {!searchQuery && (
            <Pressable
              onPress={() => navigation.navigate("AddBuyer")}
              className="mt-4 px-6 py-3 bg-gray-900 rounded-xl"
            >
              <Text className="text-white font-semibold">Add First Customer</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredBuyers}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          renderItem={({ item: buyer }) => {
            const purchaseCount = getBuyerPurchaseCount(buyer.id);
            const totalSpent = getBuyerTotalSpent(buyer.id);

            return (
              <Pressable
                onPress={() => navigation.navigate("BuyerDetail", { buyerId: buyer.id })}
                className="bg-white rounded-2xl p-4 shadow-sm active:opacity-80"
              >
                <View className="flex-row items-center">
                  <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center">
                    <Text className="text-blue-600 font-bold text-xl">
                      {buyer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1 ml-4">
                    <Text className="text-gray-900 font-semibold text-lg">{buyer.name}</Text>
                    <Text className="text-gray-500 mt-0.5">{buyer.phone}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
                </View>

                <View className="flex-row mt-4 pt-4 border-t border-gray-100">
                  <View className="flex-1">
                    <Text className="text-gray-400 text-xs">PURCHASES</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-0.5">
                      {purchaseCount}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-400 text-xs">TOTAL SPENT</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-0.5">
                      {formatCurrency(totalSpent)}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-400 text-xs">SINCE</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-0.5">
                      {format(new Date(buyer.createdAt), "MMM yy")}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
