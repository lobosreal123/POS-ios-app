import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { formatCurrency } from "../utils/currency";
import { Sale, Payment } from "../types/pos";
import { v4 as uuidv4 } from "uuid";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function UnpaidOrdersScreen() {
  const navigation = useNavigation<NavigationProp>();
  const getUnpaidSales = usePOSStore((s) => s.getUnpaidSales);
  const getBuyerById = usePOSStore((s) => s.getBuyerById);
  const updateSale = usePOSStore((s) => s.updateSale);
  const currency = usePOSStore((s) => s.currency);

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [cashAmount, setCashAmount] = useState("");
  const [mobileMoneyAmount, setMobileMoneyAmount] = useState("");

  const unpaidSales = getUnpaidSales();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const openPaymentModal = (sale: Sale) => {
    setSelectedSale(sale);
    setPayments([]);
    setCashAmount("");
    setMobileMoneyAmount("");
    setShowPaymentModal(true);
  };

  const getTotalNewPayments = () => {
    const cash = parseFloat(cashAmount) || 0;
    const mobile = parseFloat(mobileMoneyAmount) || 0;
    return cash + mobile;
  };

  const getRemainingAfterPayment = () => {
    if (!selectedSale) return 0;
    const totalAmount = selectedSale.totalAmount || selectedSale.price || 0;
    const previousPaid = selectedSale.amountPaid || 0;
    const newPayments = getTotalNewPayments();
    return Math.max(0, totalAmount - previousPaid - newPayments);
  };

  const getOverpaymentAmount = () => {
    if (!selectedSale) return 0;
    const totalAmount = selectedSale.totalAmount || selectedSale.price || 0;
    const previousPaid = selectedSale.amountPaid || 0;
    const newPayments = getTotalNewPayments();
    const remaining = totalAmount - previousPaid - newPayments;
    return remaining < 0 ? Math.abs(remaining) : 0;
  };

  const handleCompletePayment = () => {
    if (!selectedSale) return;

    const cash = parseFloat(cashAmount) || 0;
    const mobile = parseFloat(mobileMoneyAmount) || 0;

    if (cash === 0 && mobile === 0) {
      return;
    }

    const newPayments: Payment[] = [];

    if (cash > 0) {
      newPayments.push({
        id: uuidv4(),
        method: "cash",
        amount: cash,
        timestamp: new Date().toISOString(),
      });
    }

    if (mobile > 0) {
      newPayments.push({
        id: uuidv4(),
        method: "mobile_money",
        amount: mobile,
        timestamp: new Date().toISOString(),
      });
    }

    const totalAmount = selectedSale.totalAmount || selectedSale.price || 0;
    const previousPaid = selectedSale.amountPaid || 0;
    const totalPaid = previousPaid + cash + mobile;
    const amountDue = Math.max(0, totalAmount - totalPaid);

    let paymentStatus: "paid" | "unpaid" | "partial";
    if (amountDue <= 0) {
      paymentStatus = "paid";
    } else if (totalPaid > 0) {
      paymentStatus = "partial";
    } else {
      paymentStatus = "unpaid";
    }

    const allPayments = [...(selectedSale.payments || []), ...newPayments];

    updateSale(selectedSale.id, {
      payments: allPayments,
      amountPaid: totalPaid,
      amountDue: amountDue,
      paymentStatus,
    });

    setShowPaymentModal(false);
    setSelectedSale(null);
    setCashAmount("");
    setMobileMoneyAmount("");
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

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-5 pt-5">
          {/* Summary Card - Glass Effect */}
          <View className="rounded-2xl overflow-hidden mb-5">
            <LinearGradient
              colors={["#ef4444", "#dc2626"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 20, borderRadius: 16 }}
            >
              <View className="flex-row items-center mb-2">
                <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center">
                  <Ionicons name="alert-circle" size={24} color="white" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-red-100 text-sm font-medium">Total Unpaid</Text>
                  <Text className="text-white text-2xl font-bold mt-1">
                    {unpaidSales.length} {unpaidSales.length === 1 ? "Order" : "Orders"}
                  </Text>
                </View>
              </View>
              <View className="h-px bg-white/20 my-3" />
              <View className="flex-row items-center justify-between">
                <Text className="text-red-100 text-sm font-medium">Total Amount Due</Text>
                <Text className="text-white text-xl font-bold">
                  {formatCurrency(
                    unpaidSales.reduce((acc, sale) => acc + (sale.amountDue || 0), 0),
                    currency
                  )}
                </Text>
              </View>
            </LinearGradient>
          </View>

          {/* Unpaid Orders List */}
          <Text className="text-xl font-bold text-white mb-3">Unpaid Orders</Text>

          {unpaidSales.length === 0 ? (
            <View className="rounded-2xl overflow-hidden">
              <BlurView intensity={20} tint="dark" style={{ padding: 32, alignItems: "center", borderRadius: 16 }}>
                <Ionicons name="checkmark-circle" size={64} color="#34d399" />
                <Text className="text-white font-bold text-lg mt-4">All Paid!</Text>
                <Text className="text-slate-400 mt-2 text-center">
                  No unpaid or partially paid orders
                </Text>
              </BlurView>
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
                    className="rounded-2xl overflow-hidden active:opacity-80"
                  >
                    <BlurView intensity={30} tint="dark" style={{ padding: 16, borderRadius: 16 }}>
                      {/* Header */}
                      <View className="flex-row items-start justify-between mb-3">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-2">
                            <View
                              className={`px-2 py-1 rounded ${
                                isPartial ? "bg-yellow-500/30" : "bg-red-500/30"
                              }`}
                            >
                              <Text
                                className={`text-xs font-semibold ${
                                  isPartial ? "text-yellow-300" : "text-red-300"
                                }`}
                              >
                                {isPartial ? "Partial Payment" : "Unpaid"}
                              </Text>
                            </View>
                          </View>
                          <Text className="text-white font-bold text-lg">
                            {sale.buyerName}
                          </Text>
                          {buyer && (
                            <Text className="text-slate-400 text-sm">{buyer.phone}</Text>
                          )}
                          <Text className="text-slate-500 text-sm mt-1">
                            {formatDate(sale.saleDate)} • {sale.saleTime}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#475569" />
                      </View>

                      {/* Items Summary */}
                      {sale.items && sale.items.length > 0 && (
                        <View className="mb-3">
                          <Text className="text-slate-400 text-sm mb-1">Items:</Text>
                          {sale.items.slice(0, 2).map((item) => (
                            <Text key={item.id} className="text-slate-300 text-sm">
                              • {item.name} x{item.quantity}
                            </Text>
                          ))}
                          {sale.items.length > 2 && (
                            <Text className="text-slate-500 text-sm">
                              +{sale.items.length - 2} more {sale.items.length - 2 === 1 ? "item" : "items"}
                            </Text>
                          )}
                        </View>
                      )}

                      {/* Payment Info */}
                      <View className="pt-3 border-t border-white/10">
                        <View className="flex-row items-center justify-between mb-2">
                          <Text className="text-slate-400 text-sm">Total Amount:</Text>
                          <Text className="text-white font-bold">
                            {formatCurrency(totalAmount, currency)}
                          </Text>
                        </View>
                        {isPartial && (
                          <View className="flex-row items-center justify-between mb-2">
                            <Text className="text-slate-400 text-sm">Paid:</Text>
                            <Text className="text-emerald-400 font-semibold">
                              {formatCurrency(amountPaid, currency)}
                            </Text>
                          </View>
                        )}
                        <View className="flex-row items-center justify-between">
                          <Text className="text-white font-semibold">Amount Due:</Text>
                          <Text className="text-red-400 font-bold text-lg">
                            {formatCurrency(amountDue, currency)}
                          </Text>
                        </View>
                      </View>

                      {/* Cashier Info */}
                      {sale.cashierName && (
                        <View className="mt-3 pt-3 border-t border-white/10">
                          <Text className="text-slate-500 text-xs">
                            Cashier: {sale.cashierName}
                          </Text>
                        </View>
                      )}

                      {/* Pay Button */}
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          openPaymentModal(sale);
                        }}
                        className="mt-3 rounded-xl overflow-hidden"
                      >
                        <LinearGradient
                          colors={["#22c55e", "#16a34a"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={{ paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 12 }}
                        >
                          <Ionicons name="card" size={18} color="white" />
                          <Text className="text-white font-bold ml-2">Pay Now</Text>
                        </LinearGradient>
                      </Pressable>
                    </BlurView>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Payment Modal - Glass Theme */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-slate-800 rounded-t-3xl p-6 max-h-[85%]">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-white">Collect Payment</Text>
              <Pressable
                onPress={() => setShowPaymentModal(false)}
                className="w-8 h-8 bg-slate-700 rounded-full items-center justify-center"
              >
                <Ionicons name="close" size={20} color="#94a3b8" />
              </Pressable>
            </View>

            {selectedSale && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Order Summary */}
                <View className="bg-slate-700/50 rounded-2xl p-4 mb-4">
                  <Text className="text-slate-400 font-semibold mb-2">Order Summary</Text>
                  <View className="flex-row justify-between mb-1">
                    <Text className="text-slate-400">Customer:</Text>
                    <Text className="text-white font-semibold">{selectedSale.buyerName}</Text>
                  </View>
                  <View className="flex-row justify-between mb-1">
                    <Text className="text-slate-400">Total Amount:</Text>
                    <Text className="text-white font-bold">
                      {formatCurrency(selectedSale.totalAmount || selectedSale.price || 0, currency)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between mb-1">
                    <Text className="text-slate-400">Already Paid:</Text>
                    <Text className="text-emerald-400 font-semibold">
                      {formatCurrency(selectedSale.amountPaid || 0, currency)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between pt-2 border-t border-slate-600">
                    <Text className="text-white font-semibold">Amount Due:</Text>
                    <Text className="text-red-400 font-bold text-lg">
                      {formatCurrency(selectedSale.amountDue || 0, currency)}
                    </Text>
                  </View>
                </View>

                {/* Payment Inputs */}
                <View className="mb-4">
                  <Text className="text-slate-300 font-semibold mb-3">Enter Payment Amounts</Text>

                  {/* Cash Input */}
                  <View className="bg-slate-700/50 rounded-2xl p-4 mb-3">
                    <View className="flex-row items-center mb-2">
                      <View className="w-10 h-10 bg-emerald-500/30 rounded-full items-center justify-center">
                        <Ionicons name="cash" size={20} color="#34d399" />
                      </View>
                      <Text className="text-white font-semibold ml-3">Cash</Text>
                    </View>
                    <TextInput
                      value={cashAmount}
                      onChangeText={setCashAmount}
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      className="bg-slate-600 rounded-xl px-4 py-3 text-white text-lg font-semibold"
                      placeholderTextColor="#64748b"
                    />
                  </View>

                  {/* Mobile Money Input */}
                  <View className="bg-slate-700/50 rounded-2xl p-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-10 h-10 bg-blue-500/30 rounded-full items-center justify-center">
                        <Ionicons name="phone-portrait" size={20} color="#60a5fa" />
                      </View>
                      <Text className="text-white font-semibold ml-3">Mobile Money</Text>
                    </View>
                    <TextInput
                      value={mobileMoneyAmount}
                      onChangeText={setMobileMoneyAmount}
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      className="bg-slate-600 rounded-xl px-4 py-3 text-white text-lg font-semibold"
                      placeholderTextColor="#64748b"
                    />
                  </View>
                </View>

                {/* Payment Summary */}
                <View className="bg-blue-500/20 rounded-2xl p-4 mb-4">
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-slate-300">New Payment Total:</Text>
                    <Text className="text-blue-400 font-bold">
                      {formatCurrency(getTotalNewPayments(), currency)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-white font-semibold">Remaining After Payment:</Text>
                    <Text className={`font-bold text-lg ${getRemainingAfterPayment() === 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {formatCurrency(getRemainingAfterPayment(), currency)}
                    </Text>
                  </View>
                </View>

                {/* Overpayment Warning */}
                {getOverpaymentAmount() > 0 && (
                  <View className="bg-orange-500/20 border border-orange-500/30 rounded-2xl p-4 mb-4">
                    <View className="flex-row items-center">
                      <Ionicons name="warning" size={24} color="#fb923c" />
                      <View className="ml-3 flex-1">
                        <Text className="text-orange-300 font-semibold">Overpayment Warning</Text>
                        <Text className="text-orange-200 text-sm">
                          Customer is paying {formatCurrency(getOverpaymentAmount(), currency)} more than required.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Complete Payment Button */}
                <Pressable
                  onPress={handleCompletePayment}
                  disabled={getTotalNewPayments() === 0}
                  className="rounded-2xl overflow-hidden mb-4"
                >
                  <LinearGradient
                    colors={getTotalNewPayments() === 0 ? ["#475569", "#475569"] : ["#22c55e", "#16a34a"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingVertical: 16, alignItems: "center", borderRadius: 16 }}
                  >
                    <Text className={`font-bold text-lg ${getTotalNewPayments() === 0 ? "text-slate-400" : "text-white"}`}>
                      {getRemainingAfterPayment() === 0 ? "Complete Payment" : "Record Partial Payment"}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
