import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Alert, TextInput, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { format } from "date-fns";
import { formatCurrency } from "../utils/currency";
import { printReceipt, shareReceipt, ReceiptData } from "../utils/receiptGenerator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type SaleDetailRouteProp = RouteProp<RootStackParamList, "SaleDetail">;

export default function SaleDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SaleDetailRouteProp>();
  const { saleId } = route.params;

  const sales = usePOSStore((s) => s.sales);
  const deleteSale = usePOSStore((s) => s.deleteSale);
  const getBuyerById = usePOSStore((s) => s.getBuyerById);
  const verifyAdminPassword = usePOSStore((s) => s.verifyAdminPassword);
  const currency = usePOSStore((s) => s.currency);
  const appStoreName = usePOSStore((s) => s.appStoreName);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [printing, setPrinting] = useState(false);

  const sale = sales.find((s) => s.id === saleId);
  const buyer = sale ? getBuyerById(sale.buyerId) : undefined;

  const handleDelete = () => {
    Alert.alert(
      "Delete Sale",
      "Are you sure you want to delete this sale record? Admin password required.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            setShowPasswordModal(true);
          },
        },
      ]
    );
  };

  const handleConfirmDelete = () => {
    if (!verifyAdminPassword(adminPassword)) {
      Alert.alert("Error", "Incorrect admin password");
      return;
    }

    deleteSale(saleId);
    setShowPasswordModal(false);
    setAdminPassword("");
    navigation.goBack();
  };

  const handlePrintReceipt = async () => {
    if (!sale || !buyer) return;

    setPrinting(true);
    try {
      const receiptData: ReceiptData = {
        sale,
        appStoreName,
        currency,
        buyerName: sale.buyerName,
        buyerPhone: buyer?.phone,
      };

      await printReceipt(receiptData);
      setShowPrintOptions(false);
    } catch (error) {
      Alert.alert("Error", "Failed to print receipt. Please try again.");
    } finally {
      setPrinting(false);
    }
  };

  const handleShareReceipt = async () => {
    if (!sale || !buyer) return;

    setPrinting(true);
    try {
      const receiptData: ReceiptData = {
        sale,
        appStoreName,
        currency,
        buyerName: sale.buyerName,
        buyerPhone: buyer?.phone,
      };

      await shareReceipt(receiptData);
      setShowPrintOptions(false);
    } catch (error) {
      Alert.alert("Error", "Failed to share receipt. Please try again.");
    } finally {
      setPrinting(false);
    }
  };

  if (!sale) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Ionicons name="alert-circle-outline" size={48} color="#d1d5db" />
        <Text className="text-gray-400 mt-3">Sale not found</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        className="flex-1 bg-gray-50"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Devices Section */}
        {sale.items && sale.items.length > 0 ? (
        <View className="mx-5 mt-5">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Devices ({sale.items.filter((i) => i.type === "device").length})
          </Text>
          {sale.items
            .filter((item) => item.type === "device")
            .map((item, index) => (
              <View key={`device-${item.id}-${index}`} className="bg-white rounded-2xl p-5 shadow-sm mb-3">
                <View className="flex-row items-center mb-4">
                  <View className="w-14 h-14 bg-gray-100 rounded-2xl items-center justify-center">
                    <Ionicons name="phone-portrait" size={28} color="#374151" />
                  </View>
                  <View className="flex-1 ml-4">
                    <Text className="text-xl font-bold text-gray-900">{item.name}</Text>
                    <Text className="text-gray-500 mt-0.5">
                      {item.details?.storage ? `${item.details.storage} • ` : ""}{item.details?.color || ""}
                    </Text>
                  </View>
                  <View className="bg-blue-50 px-3 py-2 rounded-lg">
                    <Text className="text-blue-600 font-semibold">Qty: {item.quantity}</Text>
                  </View>
                </View>

                {item.details?.condition && (
                  <View
                    className={`self-start px-3 py-1.5 rounded-lg mb-4 ${
                      item.details.condition === "New"
                        ? "bg-green-100"
                        : item.details.condition === "Refurbished"
                        ? "bg-blue-100"
                        : "bg-orange-100"
                    }`}
                  >
                    <Text
                      className={`font-semibold ${
                        item.details.condition === "New"
                          ? "text-green-700"
                          : item.details.condition === "Refurbished"
                          ? "text-blue-700"
                          : "text-orange-700"
                      }`}
                    >
                      {item.details.condition}
                    </Text>
                  </View>
                )}

                {/* Device Identifiers */}
                <View className="border-t border-gray-100 pt-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-3">
                    Device Identifiers
                  </Text>

                  {item.details?.imei && (
                    <View className="mb-3">
                      <Text className="text-gray-500 text-sm">IMEI 1</Text>
                      <Text className="text-gray-900 font-mono text-base mt-1">
                        {item.details.imei}
                      </Text>
                    </View>
                  )}

                  {item.details?.imei2 && (
                    <View className="mb-3">
                      <Text className="text-gray-500 text-sm">IMEI 2</Text>
                      <Text className="text-gray-900 font-mono text-base mt-1">
                        {item.details.imei2}
                      </Text>
                    </View>
                  )}

                  {item.details?.serialNumber && (
                    <View className="mb-3">
                      <Text className="text-gray-500 text-sm">Serial Number</Text>
                      <Text className="text-gray-900 font-mono text-base mt-1">
                        {item.details.serialNumber}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Price */}
                <View className="mt-4 pt-4 border-t border-gray-100">
                  <Text className="text-gray-500 text-sm">Price</Text>
                  <Text className="text-2xl font-bold text-gray-900 mt-1">
                    {formatCurrency(item.price * item.quantity, currency)}
                  </Text>
                </View>
              </View>
            ))}

          {/* Accessories if any */}
          {sale.items.filter((i) => i.type === "accessory").length > 0 && (
            <View className="mt-2">
              <Text className="text-lg font-bold text-gray-900 mb-3">
                Accessories ({sale.items.filter((i) => i.type === "accessory").length})
              </Text>
              {sale.items
                .filter((item) => item.type === "accessory")
                .map((item, index) => (
                  <View key={`accessory-${item.id}-${index}`} className="bg-white rounded-2xl p-4 shadow-sm mb-3">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-gray-900">
                          {item.name}
                        </Text>
                        <Text className="text-gray-500 text-sm mt-1">
                          Qty: {item.quantity}
                        </Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900">
                        {formatCurrency(item.price * item.quantity, currency)}
                      </Text>
                    </View>
                  </View>
                ))}
            </View>
          )}
        </View>
      ) : (
        <View>
          <View className="mx-5 mt-5 bg-white rounded-2xl p-5 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-14 h-14 bg-gray-100 rounded-2xl items-center justify-center">
                <Ionicons name="phone-portrait" size={28} color="#374151" />
              </View>
              <View className="flex-1 ml-4">
                <Text className="text-xl font-bold text-gray-900">{sale.deviceModel}</Text>
                <Text className="text-gray-500 mt-0.5">
                  {sale.storage ? `${sale.storage} • ` : ""}{sale.color || ""}
                </Text>
              </View>
              <View className="bg-blue-50 px-3 py-2 rounded-lg">
                <Text className="text-blue-600 font-semibold">Qty: 1</Text>
              </View>
            </View>

            <View
              className={`self-start px-3 py-1.5 rounded-lg ${
                sale.condition === "New"
                  ? "bg-green-100"
                  : sale.condition === "Refurbished"
                  ? "bg-blue-100"
                  : "bg-orange-100"
              }`}
            >
              <Text
                className={`font-semibold ${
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

            <View className="mt-5 pt-5 border-t border-gray-100">
              <Text className="text-gray-500 text-sm">Sale Price</Text>
              <Text className="text-3xl font-bold text-gray-900 mt-1">
                {formatCurrency(sale.price, currency)}
              </Text>
            </View>
          </View>

          {/* IMEI Info */}
          <View className="mx-5 mt-4 bg-white rounded-2xl p-5 shadow-sm">
            <Text className="text-lg font-bold text-gray-900 mb-4">Device Identifiers</Text>

            <View className="mb-4">
              <Text className="text-gray-500 text-sm">IMEI 1</Text>
              <Text className="text-gray-900 font-mono text-lg mt-1">{sale.imei}</Text>
            </View>

            {sale.imei2 && (
              <View className="mb-4">
                <Text className="text-gray-500 text-sm">IMEI 2</Text>
                <Text className="text-gray-900 font-mono text-lg mt-1">{sale.imei2}</Text>
              </View>
            )}

            {sale.serialNumber && (
              <View>
                <Text className="text-gray-500 text-sm">Serial Number</Text>
                <Text className="text-gray-900 font-mono text-lg mt-1">{sale.serialNumber}</Text>
              </View>
            )}
          </View>
        </View>
      )}

        {/* Payment Information */}
        {sale.payments && sale.payments.length > 0 && (
        <View className="mx-5 mt-4 bg-white rounded-2xl p-5 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 mb-4">Payment Details</Text>

          <View className="mb-3">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-gray-500 text-sm">Total Amount</Text>
              <Text className="text-gray-900 font-bold">
                {formatCurrency(sale.totalAmount || sale.price, currency)}
              </Text>
            </View>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-gray-500 text-sm">Amount Paid</Text>
              <Text className="text-green-600 font-bold">
                {formatCurrency(sale.amountPaid || 0, currency)}
              </Text>
            </View>
            {sale.amountDue && sale.amountDue > 0 && (
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-500 text-sm">Amount Due</Text>
                <Text className="text-red-600 font-bold">
                  {formatCurrency(sale.amountDue, currency)}
                </Text>
              </View>
            )}
          </View>

          <View className="border-t border-gray-100 pt-3 mt-3">
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Payment Methods Used
            </Text>
            {sale.payments.map((payment, index) => (
              <View
                key={`payment-${payment.id}-${index}`}
                className={`flex-row items-center justify-between ${
                  index < sale.payments!.length - 1 ? "mb-2" : ""
                }`}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name={payment.method === "cash" ? "cash" : "phone-portrait"}
                    size={16}
                    color="#6b7280"
                  />
                  <Text className="text-gray-700 ml-2">
                    {payment.method === "cash" ? "Cash" : "Mobile Money"}
                  </Text>
                </View>
                <Text className="text-gray-900 font-semibold">
                  {formatCurrency(payment.amount, currency)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

        {/* Sale Date & Time */}
        <View className="mx-5 mt-4 bg-white rounded-2xl p-5 shadow-sm">
        <Text className="text-lg font-bold text-gray-900 mb-4">Sale Information</Text>

        <View className="flex-row mb-3">
          <View className="flex-1">
            <Text className="text-gray-500 text-sm">Date</Text>
            <Text className="text-gray-900 font-medium mt-1">
              {format(new Date(sale.saleDate), "MMMM d, yyyy")}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-gray-500 text-sm">Time</Text>
            <Text className="text-gray-900 font-medium mt-1">
              {sale.saleTime ? sale.saleTime.slice(0, 5) : "N/A"}
            </Text>
          </View>
        </View>

        {sale.cashierName && (
          <View className="mb-3">
            <Text className="text-gray-500 text-sm">Cashier</Text>
            <Text className="text-gray-900 font-medium mt-1">{sale.cashierName}</Text>
          </View>
        )}

        {sale.notes && (
          <View className="mt-3 pt-3 border-t border-gray-100">
            <Text className="text-gray-500 text-sm">Notes</Text>
            <Text className="text-gray-900 mt-1">{sale.notes}</Text>
          </View>
        )}
      </View>

        {/* Buyer Info */}
        <View className="mx-5 mt-4 bg-white rounded-2xl p-5 shadow-sm">
        <Text className="text-lg font-bold text-gray-900 mb-4">Customer</Text>

        <Pressable
          onPress={() => buyer && navigation.navigate("BuyerDetail", { buyerId: buyer.id })}
          className="flex-row items-center active:opacity-70"
        >
          <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
            <Text className="text-blue-600 font-bold text-lg">
              {sale.buyerName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 font-semibold">{sale.buyerName}</Text>
            {buyer && <Text className="text-gray-500 text-sm mt-0.5">{buyer.phone}</Text>}
          </View>
          <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
        </Pressable>
      </View>

        {/* Print/Share Button */}
        <View className="mx-5 mt-4">
        <Pressable
          onPress={() => setShowPrintOptions(true)}
          className="bg-blue-600 rounded-2xl py-4 items-center active:opacity-80"
        >
          <View className="flex-row items-center">
            <Ionicons name="print" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">Print / Share Receipt</Text>
          </View>
        </Pressable>
      </View>

        {/* Delete Button */}
        <View className="mx-5 mt-4">
        <Pressable
          onPress={handleDelete}
          className="bg-red-50 rounded-2xl py-4 items-center active:opacity-80"
        >
          <Text className="text-red-600 font-semibold">Delete Sale Record</Text>
        </Pressable>
      </View>
      </ScrollView>

    {/* Print Options Modal */}
    <Modal
      visible={showPrintOptions}
      transparent
      animationType="fade"
      onRequestClose={() => setShowPrintOptions(false)}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center self-center mb-4">
            <Ionicons name="print" size={28} color="#2563eb" />
          </View>
          <Text className="text-xl font-bold text-gray-900 text-center mb-2">
            Receipt Options
          </Text>
          <Text className="text-gray-600 text-center mb-6">
            Choose how you want to generate the receipt
          </Text>

          <View className="gap-3">
            <Pressable
              onPress={handlePrintReceipt}
              disabled={printing}
              className="bg-blue-600 rounded-xl py-3.5 items-center active:opacity-80 flex-row justify-center"
            >
              <Ionicons name="print" size={20} color="white" />
              <Text className="text-white font-bold text-base ml-2">
                {printing ? "Generating..." : "Print Receipt"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleShareReceipt}
              disabled={printing}
              className="bg-green-600 rounded-xl py-3.5 items-center active:opacity-80 flex-row justify-center"
            >
              <Ionicons name="share" size={20} color="white" />
              <Text className="text-white font-bold text-base ml-2">
                {printing ? "Generating..." : "Share as PDF"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowPrintOptions(false)}
              className="bg-gray-100 rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-gray-700 font-bold text-base">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>

    {/* Admin Password Modal */}
    <Modal
      visible={showPasswordModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowPasswordModal(false)}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          <View className="w-14 h-14 bg-red-100 rounded-full items-center justify-center self-center mb-4">
            <Ionicons name="lock-closed" size={28} color="#dc2626" />
          </View>
          <Text className="text-xl font-bold text-gray-900 text-center mb-2">
            Admin Password Required
          </Text>
          <Text className="text-gray-600 text-center mb-6">
            Enter admin password to delete this sale record
          </Text>

          <TextInput
            value={adminPassword}
            onChangeText={setAdminPassword}
            placeholder="Enter admin password"
            secureTextEntry
            className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-4"
            placeholderTextColor="#9ca3af"
            autoFocus
          />

          <View className="flex-row gap-3">
            <Pressable
              onPress={() => {
                setShowPasswordModal(false);
                setAdminPassword("");
              }}
              className="flex-1 bg-gray-100 rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-gray-700 font-bold text-base">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmDelete}
              className="flex-1 bg-red-600 rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-white font-bold text-base">Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
    </>
  );
}
