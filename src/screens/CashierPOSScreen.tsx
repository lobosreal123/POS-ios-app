import React, { useState, useEffect, useRef, createRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";
import { CartItem, iPhoneModels, Buyer, Sale, Payment, Accessory } from "../types/pos";
import { v4 as uuidv4 } from "uuid";
import { formatCurrency } from "../utils/currency";
import { printReceipt, shareReceipt, ReceiptData } from "../utils/receiptGenerator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CashierPOSScreen() {
  const navigation = useNavigation<NavigationProp>();
  const currentCashier = usePOSStore((s) => s.currentCashier);
  const setCurrentCashier = usePOSStore((s) => s.setCurrentCashier);
  const inventory = usePOSStore((s) => s.inventory);
  const accessories = usePOSStore((s) => s.accessories);
  const buyers = usePOSStore((s) => s.buyers);
  const addSale = usePOSStore((s) => s.addSale);
  const addBuyer = usePOSStore((s) => s.addBuyer);
  const updateInventoryItem = usePOSStore((s) => s.updateInventoryItem);
  const updateAccessory = usePOSStore((s) => s.updateAccessory);
  const getInventoryItem = usePOSStore((s) => s.getInventoryItem);
  const getUnpaidSales = usePOSStore((s) => s.getUnpaidSales);
  const updateSale = usePOSStore((s) => s.updateSale);
  const currency = usePOSStore((s) => s.currency);
  const appStoreName = usePOSStore((s) => s.appStoreName);
  const pendingCartItem = usePOSStore((s) => s.pendingCartItem);
  const setPendingCartItem = usePOSStore((s) => s.setPendingCartItem);
  const pendingCartItems = usePOSStore((s) => s.pendingCartItems);
  const clearPendingCartItems = usePOSStore((s) => s.clearPendingCartItems);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);

  // Modals
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [showAddAccessory, setShowAddAccessory] = useState(false);
  const [showBuyerPicker, setShowBuyerPicker] = useState(false);
  const [showNewBuyerForm, setShowNewBuyerForm] = useState(false);
  const [showIMEIModal, setShowIMEIModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false);
  const [showUnpaidPaymentModal, setShowUnpaidPaymentModal] = useState(false);
  const [selectedUnpaidSale, setSelectedUnpaidSale] = useState<Sale | null>(null);
  const [unpaidPayments, setUnpaidPayments] = useState<Payment[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [printingReceipt, setPrintingReceipt] = useState(false);
  const [showPaymentConfirmation, setShowPaymentConfirmation] = useState(false);

  // Device form
  const [selectedModel, setSelectedModel] = useState("");
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedCondition, setSelectedCondition] = useState<"New" | "Refurbished" | "Used">("New");

  // Accessory form
  const [selectedAccessoryId, setSelectedAccessoryId] = useState("");

  // New buyer form
  const [newBuyerName, setNewBuyerName] = useState("");
  const [newBuyerPhone, setNewBuyerPhone] = useState("");
  const [newBuyerEmail, setNewBuyerEmail] = useState("");
  const [newBuyerAddress, setNewBuyerAddress] = useState("");
  const [buyerSearch, setBuyerSearch] = useState("");

  // IMEI form
  const [imeiInputs, setImeiInputs] = useState<{ [key: string]: { imei: string; imei2: string; serial: string } }>({});
  const [currentIMEIIndex, setCurrentIMEIIndex] = useState(0);
  const imeiRefs = useRef<{ [key: string]: TextInput | null }>({});

  // Payment form
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currentPaymentMethod, setCurrentPaymentMethod] = useState<"cash" | "mobile_money">("cash");
  const [currentPaymentAmount, setCurrentPaymentAmount] = useState("");

  const selectedDevice = iPhoneModels.find((d) => d.model === selectedModel);
  const isCustomItem = !selectedDevice && selectedModel; // It's a custom item if not an iPhone model
  const customItem = isCustomItem ? inventory.find((item) => item.model === selectedModel) : null;

  // Handle navigation when cashier is not logged in
  useEffect(() => {
    if (!currentCashier) {
      // Use setTimeout to avoid navigation during render
      const timer = setTimeout(() => {
        navigation.goBack();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [currentCashier, navigation]);

  // Focus first IMEI field when modal opens
  useEffect(() => {
    if (showIMEIModal) {
      const deviceItems = getDeviceCartItems();
      if (deviceItems.length > 0) {
        const firstKey = `${deviceItems[0].id}-0`;
        // Delay to ensure modal is fully rendered
        setTimeout(() => {
          imeiRefs.current[firstKey]?.focus();
        }, 300);
      }
    }
  }, [showIMEIModal]);

  // Handle pending cart items from dashboard (multiple items with quantities)
  useEffect(() => {
    if (pendingCartItems.length > 0 && currentCashier) {
      const cartItems: CartItem[] = pendingCartItems.map((pending) => ({
        id: pending.item.id,
        type: "device" as const,
        name: pending.item.model,
        price: pending.item.price,
        quantity: pending.quantity,
        details: {
          model: pending.item.model,
          storage: pending.item.storage,
          color: pending.item.color,
          condition: pending.item.condition,
        },
      }));

      setCart(cartItems);
      clearPendingCartItems();
    }
  }, [pendingCartItems, currentCashier]);

  // Handle single pending cart item from dashboard (backwards compatibility)
  useEffect(() => {
    if (pendingCartItem && currentCashier) {
      // Create a cart item from the pending inventory item
      const cartItem: CartItem = {
        id: pendingCartItem.id,
        type: "device",
        name: pendingCartItem.model,
        price: pendingCartItem.price,
        quantity: 1,
        details: {
          model: pendingCartItem.model,
          storage: pendingCartItem.storage,
          color: pendingCartItem.color,
          condition: pendingCartItem.condition,
        },
      };

      // Add to cart
      setCart([cartItem]);

      // Clear the pending cart item
      setPendingCartItem(null);
    }
  }, [pendingCartItem, currentCashier]);

  const showErrorModal = (message: string) => {
    setErrorMessage(message);
    setShowError(true);
  };

  const handleLogout = () => {
    setCurrentCashier(null);
    navigation.goBack();
  };

  const handleClosePOS = () => {
    // Reset navigation stack to MainTabs to avoid double-stacked screens
    navigation.reset({
      index: 0,
      routes: [{ name: "MainTabs" }],
    });
  };

  const getCartTotal = () => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const getDeviceCartItems = () => {
    return cart.filter((item) => item.type === "device");
  };

  const getNextIMEIFieldKey = (currentKey: string) => {
    const deviceItems = getDeviceCartItems();
    const allKeys: string[] = [];

    deviceItems.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        allKeys.push(`${item.id}-${i}`);
      }
    });

    const currentIndex = allKeys.indexOf(currentKey);
    if (currentIndex >= 0 && currentIndex < allKeys.length - 1) {
      return allKeys[currentIndex + 1];
    }
    return null;
  };

  const getTotalPaid = () => {
    return payments.reduce((acc, p) => acc + p.amount, 0);
  };

  const addToCart = (item: CartItem) => {
    console.log("Adding item to cart:", item);
    setCart((prevCart) => {
      const newCart = [...prevCart, item];
      console.log("New cart:", newCart);
      return newCart;
    });
  };

  const removeFromCart = (itemId: string) => {
    console.log("Removing item from cart:", itemId);
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  const updateCartItemQuantity = (itemId: string, delta: number) => {
    console.log("Updating quantity for item:", itemId, "delta:", delta);
    setCart((prevCart) => prevCart.map((item) => {
      if (item.id === itemId) {
        const newQuantity = item.quantity + delta;
        console.log("Old quantity:", item.quantity, "New quantity:", newQuantity);
        if (newQuantity < 1) return item;
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const handleAddDevice = () => {
    console.log("handleAddDevice called");
    console.log("Selected:", selectedModel, selectedStorage, selectedColor, selectedCondition);

    if (!selectedModel || !selectedStorage || !selectedColor) {
      showErrorModal("Please select model, storage, and color");
      return;
    }

    const inventoryItem = inventory.find(
      (i) =>
        i.model === selectedModel &&
        i.storage === selectedStorage &&
        i.color === selectedColor &&
        i.condition === selectedCondition
    );

    console.log("Found inventory item:", inventoryItem);

    if (!inventoryItem) {
      showErrorModal("Device not found in inventory");
      return;
    }

    if (inventoryItem.quantity < 1) {
      showErrorModal("Device is out of stock");
      return;
    }

    const cartItem: CartItem = {
      id: uuidv4(),
      type: "device",
      name: `${selectedModel} ${selectedStorage} ${selectedColor}`,
      price: inventoryItem.price,
      quantity: 1,
      details: {
        model: selectedModel,
        storage: selectedStorage,
        color: selectedColor,
        condition: selectedCondition,
      },
    };

    console.log("Adding cart item:", cartItem);
    addToCart(cartItem);

    // Close modal and reset form after a small delay to ensure state updates
    setTimeout(() => {
      setShowAddDevice(false);
      setSelectedModel("");
      setSelectedStorage("");
      setSelectedColor("");
      setSelectedCondition("New");
    }, 100);
  };

  const handleAddAccessory = (accessoryToAdd?: Accessory) => {
    console.log("handleAddAccessory called with:", accessoryToAdd);
    const accessory = accessoryToAdd || accessories.find((a) => a.id === selectedAccessoryId);

    console.log("Accessory found:", accessory);

    if (!accessory) {
      showErrorModal("Please select an accessory");
      return;
    }

    if (accessory.quantity < 1) {
      showErrorModal("Accessory is out of stock");
      return;
    }

    const cartItem: CartItem = {
      id: uuidv4(),
      type: "accessory",
      name: accessory.name,
      price: accessory.price,
      quantity: 1,
    };

    console.log("Adding accessory to cart:", cartItem);
    addToCart(cartItem);

    // Close modal and reset after delay
    setTimeout(() => {
      setShowAddAccessory(false);
      setSelectedAccessoryId("");
    }, 100);
  };

  const handleCreateBuyer = () => {
    if (!newBuyerName.trim()) {
      showErrorModal("Please enter buyer name");
      return;
    }

    const newBuyer: Buyer = {
      id: uuidv4(),
      name: newBuyerName.trim(),
      phone: newBuyerPhone.trim() || undefined,
      email: newBuyerEmail.trim() || undefined,
      address: newBuyerAddress.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    addBuyer(newBuyer);
    setSelectedBuyer(newBuyer);
    setShowNewBuyerForm(false);
    setShowBuyerPicker(false);
    setNewBuyerName("");
    setNewBuyerPhone("");
    setNewBuyerEmail("");
    setNewBuyerAddress("");
  };

  const proceedToIMEI = () => {
    if (!selectedBuyer) {
      showErrorModal("Please select a customer");
      return;
    }

    if (cart.length === 0) {
      showErrorModal("Cart is empty");
      return;
    }

    const deviceItems = getDeviceCartItems();
    if (deviceItems.length > 0) {
      setShowIMEIModal(true);
    } else {
      proceedToPayment();
    }
  };

  const proceedToPayment = () => {
    // Validate IMEI/Serial before proceeding to payment
    const deviceItems = getDeviceCartItems();

    for (const item of deviceItems) {
      const totalDevices = item.quantity;
      for (let i = 0; i < totalDevices; i++) {
        const key = `${item.id}-${i}`;
        const imeiData = imeiInputs[key];

        const isIPhone = item.name.toLowerCase().includes("iphone");
        const isIPad = item.name.toLowerCase().includes("ipad");

        if (isIPhone) {
          if (!imeiData || !imeiData.imei || imeiData.imei.length < 15) {
            showErrorModal(`Please enter valid IMEI1 (15 digits) for all ${item.name} devices before proceeding`);
            return;
          }
        } else if (isIPad) {
          if (!imeiData || !imeiData.serial || imeiData.serial.length < 8) {
            showErrorModal(`Please enter valid Serial Number for all ${item.name} devices before proceeding`);
            return;
          }
        } else {
          if (!imeiData || (!imeiData.imei && !imeiData.serial)) {
            showErrorModal(`Please enter IMEI or Serial Number for all ${item.name} devices before proceeding`);
            return;
          }
        }
      }
    }

    // All validations passed, proceed to payment
    setShowIMEIModal(false);
    setShowPaymentModal(true);
  };

  const addPayment = () => {
    const amount = Number(currentPaymentAmount);
    if (!amount || amount <= 0) {
      showErrorModal("Please enter a valid amount");
      return;
    }

    const totalPaid = getTotalPaid();
    const remaining = getCartTotal() - totalPaid;

    if (amount > remaining) {
      showErrorModal(`Amount exceeds remaining balance of $${remaining}`);
      return;
    }

    const payment: Payment = {
      id: uuidv4(),
      method: currentPaymentMethod,
      amount,
      timestamp: new Date().toISOString(),
    };

    setPayments([...payments, payment]);
    setCurrentPaymentAmount("");
  };

  const removePayment = (paymentId: string) => {
    setPayments(payments.filter((p) => p.id !== paymentId));
  };

  const completeSale = () => {
    console.log("Complete Sale button pressed!");

    if (!selectedBuyer || !currentCashier) {
      console.log("Missing buyer or cashier");
      showErrorModal("Missing buyer or cashier information");
      return;
    }

    const deviceItems = getDeviceCartItems();
    console.log("Device items:", deviceItems.length);

    // Check IMEI for all devices (only IMEI1 required for iPhones)
    for (const item of deviceItems) {
      const totalDevices = item.quantity;
      for (let i = 0; i < totalDevices; i++) {
        const key = `${item.id}-${i}`;
        const imeiData = imeiInputs[key];

        // For iPhones, only IMEI1 is required (15 digits)
        // For iPads, serial number would be required instead
        const isIPhone = item.name.toLowerCase().includes("iphone");
        const isIPad = item.name.toLowerCase().includes("ipad");

        if (isIPhone) {
          if (!imeiData || !imeiData.imei || imeiData.imei.length < 15) {
            console.log("Invalid IMEI at key:", key);
            showErrorModal(`Please enter valid IMEI1 (15 digits) for ${item.name}`);
            return;
          }
        } else if (isIPad) {
          if (!imeiData || !imeiData.serial || imeiData.serial.length < 8) {
            console.log("Invalid Serial at key:", key);
            showErrorModal(`Please enter valid Serial Number for ${item.name}`);
            return;
          }
        } else {
          // For other devices, require at least IMEI1 or serial
          if (!imeiData || (!imeiData.imei && !imeiData.serial)) {
            console.log("Invalid device ID at key:", key);
            showErrorModal(`Please enter IMEI or Serial Number for ${item.name}`);
            return;
          }
        }
      }
    }

    const totalAmount = getCartTotal();
    const amountPaid = getTotalPaid();
    const amountDue = totalAmount - amountPaid;
    console.log("Total:", totalAmount, "Paid:", amountPaid, "Due:", amountDue);

    // Check if payment is incomplete and show confirmation
    if (amountDue > 0) {
      console.log("Payment incomplete, showing confirmation modal");
      setShowPaymentModal(false); // Close payment modal first
      setTimeout(() => {
        setShowPaymentConfirmation(true);
      }, 100);
      return;
    }

    console.log("Payment complete, finalizing sale");
    // Payment is complete, proceed with sale
    finalizeSale();
  };

  const finalizeSale = () => {
    const deviceItems = getDeviceCartItems();
    const totalAmount = getCartTotal();
    const amountPaid = getTotalPaid();
    const amountDue = totalAmount - amountPaid;

    let paymentStatus: "paid" | "unpaid" | "partial";
    if (amountPaid === 0) {
      paymentStatus = "unpaid";
    } else if (amountDue > 0) {
      paymentStatus = "partial";
    } else {
      paymentStatus = "paid";
    }

    // Update cart items with IMEI data before saving
    // For devices with multiple quantities, expand them into individual items with their own IMEIs
    const cartWithIMEI = cart.flatMap((cartItem) => {
      if (cartItem.type === "device" && cartItem.quantity > 0) {
        // For multi-quantity device items, create separate items for each unit with its IMEI
        const expandedItems = [];
        for (let i = 0; i < cartItem.quantity; i++) {
          const imeiKey = `${cartItem.id}-${i}`;
          const imeiData = imeiInputs[imeiKey];
          expandedItems.push({
            ...cartItem,
            quantity: 1, // Each expanded item has quantity 1
            id: `${cartItem.id}-unit-${i}`, // Unique ID for each unit
            details: {
              ...cartItem.details,
              imei: imeiData?.imei || "",
              imei2: imeiData?.imei2 || "",
              serialNumber: imeiData?.serial || "",
            },
          });
        }
        return expandedItems;
      }
      return [cartItem]; // Accessories stay as is
    });

    const now = new Date();
    const sale: Sale = {
      id: uuidv4(),
      buyerId: selectedBuyer!.id,
      buyerName: selectedBuyer!.name,
      cashierId: currentCashier!.id,
      cashierName: currentCashier!.fullName,
      deviceModel: deviceItems.length > 0 ? deviceItems[0].name : "N/A",
      imei: deviceItems.length > 0 && imeiInputs[`${deviceItems[0].id}-0`]
        ? imeiInputs[`${deviceItems[0].id}-0`].imei
        : "N/A",
      imei2: deviceItems.length > 0 && imeiInputs[`${deviceItems[0].id}-0`]
        ? imeiInputs[`${deviceItems[0].id}-0`].imei2
        : undefined,
      serialNumber: deviceItems.length > 0 && imeiInputs[`${deviceItems[0].id}-0`]
        ? imeiInputs[`${deviceItems[0].id}-0`].serial
        : undefined,
      color: deviceItems.length > 0 ? deviceItems[0].details?.color || "N/A" : "N/A",
      storage: deviceItems.length > 0 ? deviceItems[0].details?.storage || "N/A" : "N/A",
      condition: (deviceItems.length > 0 ? deviceItems[0].details?.condition : "New") as "New" | "Refurbished" | "Used",
      price: deviceItems.length > 0 ? deviceItems[0].price : 0,
      items: cartWithIMEI,
      totalAmount,
      payments,
      amountPaid,
      amountDue,
      paymentStatus,
      saleDate: now.toISOString().split("T")[0],
      saleTime: now.toTimeString().split(" ")[0],
    };

    addSale(sale);

    // Update inventory
    cart.forEach((item) => {
      if (item.type === "device" && item.details) {
        const inventoryItem = inventory.find(
          (i) =>
            i.model === item.details?.model &&
            i.storage === item.details?.storage &&
            i.color === item.details?.color &&
            i.condition === item.details?.condition
        );
        if (inventoryItem) {
          updateInventoryItem(inventoryItem.id, {
            quantity: inventoryItem.quantity - item.quantity,
          });
        }
      } else if (item.type === "accessory") {
        const accessory = accessories.find((a) => a.name === item.name);
        if (accessory) {
          updateAccessory(accessory.id, {
            quantity: accessory.quantity - item.quantity,
          });
        }
      }
    });

    // Store completed sale for receipt printing
    setCompletedSale(sale);

    // Reset
    setCart([]);
    setSelectedBuyer(null);
    setPayments([]);
    setImeiInputs({});
    setShowPaymentModal(false);
    setShowPaymentConfirmation(false);

    // Show success modal with print option
    setShowSuccessModal(true);
  };

  const handleOpenUnpaidPayment = (sale: Sale) => {
    setSelectedUnpaidSale(sale);
    setUnpaidPayments(sale.payments || []);
    setShowUnpaidPaymentModal(true);
  };

  const addUnpaidPayment = () => {
    if (!selectedUnpaidSale) return;

    const amount = parseFloat(currentPaymentAmount);
    if (isNaN(amount) || amount <= 0) {
      showErrorModal("Please enter a valid amount");
      return;
    }

    const payment: Payment = {
      id: uuidv4(),
      method: currentPaymentMethod,
      amount,
      timestamp: new Date().toISOString(),
    };

    setUnpaidPayments([...unpaidPayments, payment]);
    setCurrentPaymentAmount("");
  };

  const removeUnpaidPayment = (paymentId: string) => {
    setUnpaidPayments(unpaidPayments.filter((p) => p.id !== paymentId));
  };

  const getTotalUnpaidPaid = () => {
    return unpaidPayments.reduce((acc, p) => acc + p.amount, 0);
  };

  const completeUnpaidSalePayment = () => {
    if (!selectedUnpaidSale) return;

    const totalAmount = selectedUnpaidSale.totalAmount || 0;
    const previousPaid = selectedUnpaidSale.amountPaid || 0;
    const newPayments = getTotalUnpaidPaid();
    const totalPaid = previousPaid + newPayments;
    const amountDue = totalAmount - totalPaid;

    let paymentStatus: "paid" | "unpaid" | "partial";
    if (amountDue <= 0) {
      paymentStatus = "paid";
    } else if (totalPaid > 0) {
      paymentStatus = "partial";
    } else {
      paymentStatus = "unpaid";
    }

    const allPayments = [...(selectedUnpaidSale.payments || []), ...unpaidPayments];

    updateSale(selectedUnpaidSale.id, {
      payments: allPayments,
      amountPaid: totalPaid,
      amountDue: Math.max(0, amountDue),
      paymentStatus,
    });

    setShowUnpaidPaymentModal(false);
    setSelectedUnpaidSale(null);
    setUnpaidPayments([]);
    showErrorModal("Payment updated successfully!");
  };

  const handlePrintReceipt = async () => {
    if (!completedSale) return;

    setPrintingReceipt(true);
    try {
      const buyer = buyers.find(b => b.id === completedSale.buyerId);
      const receiptData: ReceiptData = {
        sale: completedSale,
        appStoreName,
        currency,
        buyerName: completedSale.buyerName,
        buyerPhone: buyer?.phone,
      };

      await printReceipt(receiptData);
      setShowSuccessModal(false);
      setCompletedSale(null);
    } catch (error) {
      showErrorModal("Failed to print receipt. Please try again.");
    } finally {
      setPrintingReceipt(false);
    }
  };

  const handleShareReceipt = async () => {
    if (!completedSale) return;

    setPrintingReceipt(true);
    try {
      const buyer = buyers.find(b => b.id === completedSale.buyerId);
      const receiptData: ReceiptData = {
        sale: completedSale,
        appStoreName,
        currency,
        buyerName: completedSale.buyerName,
        buyerPhone: buyer?.phone,
      };

      await shareReceipt(receiptData);
      setShowSuccessModal(false);
      setCompletedSale(null);
    } catch (error) {
      showErrorModal("Failed to share receipt. Please try again.");
    } finally {
      setPrintingReceipt(false);
    }
  };

  const filteredBuyers = buyers.filter(
    (b) =>
      b.name?.toLowerCase().includes(buyerSearch.toLowerCase()) ||
      b.phone?.includes(buyerSearch)
  );

  // Don't render if no cashier (useEffect will handle navigation)
  if (!currentCashier) {
    return null;
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-5 pt-12 pb-3 bg-blue-600">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Point of Sale</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Cashier: {currentCashier.fullName}
            </Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleClosePOS}
              className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center active:bg-blue-700"
            >
              <Ionicons name="close" size={24} color="white" />
            </Pressable>
            <Pressable
              onPress={() => navigation.goBack()}
              className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center active:bg-blue-700"
            >
              <Ionicons name="chevron-back" size={20} color="white" />
            </Pressable>
            <Pressable
              onPress={handleLogout}
              className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center active:bg-blue-700"
            >
              <Ionicons name="log-out-outline" size={20} color="white" />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Customer Section */}
        <View className="px-5 pt-5">
          <Text className="text-lg font-bold text-gray-900 mb-3">Customer</Text>
          {selectedBuyer ? (
            <View className="bg-white rounded-2xl p-4 flex-row items-center">
              <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                <Text className="text-blue-600 font-bold text-lg">
                  {selectedBuyer.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-gray-900 font-semibold">{selectedBuyer.name}</Text>
                <Text className="text-gray-500 text-sm">{selectedBuyer.phone}</Text>
              </View>
              <Pressable
                onPress={() => {
                  setSelectedBuyer(null);
                  setShowBuyerPicker(true);
                }}
                className="px-3 py-2 bg-gray-100 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-sm">Change</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowBuyerPicker(true)}
              className="bg-white rounded-2xl p-4 flex-row items-center active:opacity-80"
            >
              <View className="w-12 h-12 bg-gray-100 rounded-full items-center justify-center">
                <Ionicons name="person-add-outline" size={22} color="#6b7280" />
              </View>
              <Text className="ml-3 text-gray-500 font-medium">Select customer</Text>
              <Ionicons name="chevron-forward" size={20} color="#d1d5db" className="ml-auto" />
            </Pressable>
          )}
        </View>

        {/* Cart */}
        <View className="px-5 pt-5">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-gray-900">Cart ({cart.length})</Text>
            <Text className="text-xl font-bold text-blue-600">{formatCurrency(getCartTotal(), currency)}</Text>
          </View>

          {cart.length === 0 ? (
            <View className="bg-white rounded-2xl p-8 items-center">
              <Ionicons name="cart-outline" size={48} color="#d1d5db" />
              <Text className="text-gray-400 mt-3">Cart is empty</Text>
            </View>
          ) : (
            <View>
              {cart.map((item, index) => (
                <View key={item.id} className={`bg-white rounded-2xl p-4 ${index < cart.length - 1 ? 'mb-3' : ''}`}>
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2">
                        <View
                          className={`px-2 py-1 rounded ${
                            item.type === "device" ? "bg-blue-100" : "bg-purple-100"
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              item.type === "device" ? "text-blue-700" : "text-purple-700"
                            }`}
                          >
                            {item.type === "device" ? "Device" : "Accessory"}
                          </Text>
                        </View>
                      </View>
                      <Text className="text-gray-900 font-bold text-base mt-2">
                        {item.name}
                      </Text>
                      {item.details?.condition && (
                        <Text className="text-gray-500 text-sm">
                          {item.details.condition}
                        </Text>
                      )}
                    </View>
                    <Pressable
                      onPress={() => removeFromCart(item.id)}
                      className="p-2 bg-red-50 rounded-lg"
                    >
                      <Ionicons name="trash-outline" size={18} color="#dc2626" />
                    </Pressable>
                  </View>

                  <View className="flex-row items-center justify-between">
                    <Text className="text-gray-900 font-bold text-lg">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </Text>
                    <View className="flex-row items-center gap-3">
                      <Pressable
                        onPress={() => updateCartItemQuantity(item.id, -1)}
                        className="w-8 h-8 bg-gray-100 rounded-lg items-center justify-center"
                      >
                        <Ionicons name="remove" size={18} color="#374151" />
                      </Pressable>
                      <Text className="text-gray-900 font-bold text-lg min-w-8 text-center">
                        {item.quantity}
                      </Text>
                      <Pressable
                        onPress={() => updateCartItemQuantity(item.id, 1)}
                        className="w-8 h-8 bg-gray-100 rounded-lg items-center justify-center"
                      >
                        <Ionicons name="add" size={18} color="#374151" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Checkout Button - Right below cart */}
          {cart.length > 0 && selectedBuyer && (
            <View className="mt-4">
              <Pressable
                onPress={proceedToIMEI}
                className="bg-green-600 rounded-2xl p-4 items-center active:opacity-80 shadow-lg"
              >
                <View className="flex-row items-center">
                  <Ionicons name="card-outline" size={22} color="white" />
                  <Text className="text-white text-lg font-bold ml-2">Proceed to Checkout</Text>
                </View>
                <Text className="text-green-100 text-sm mt-1">
                  Total: {formatCurrency(getCartTotal(), currency)}
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Add Items Buttons */}
        <View className="px-5 pt-5">
          <Pressable
            onPress={() => setShowAddDevice(true)}
            className="bg-blue-600 rounded-2xl p-4 flex-row items-center justify-center active:opacity-80 mb-3"
          >
            <Ionicons name="phone-portrait" size={22} color="white" />
            <Text className="text-white text-base font-semibold ml-2">Add Device</Text>
          </Pressable>

          <Pressable
            onPress={() => setShowAddAccessory(true)}
            className="bg-purple-600 rounded-2xl p-4 flex-row items-center justify-center active:opacity-80"
          >
            <Ionicons name="hardware-chip" size={22} color="white" />
            <Text className="text-white text-base font-semibold ml-2">Add Accessory</Text>
          </Pressable>
        </View>

        {/* Unpaid Orders Section */}
        {getUnpaidSales().length > 0 && (
          <View className="px-5 pt-5">
            <Text className="text-lg font-bold text-gray-900 mb-3">Unpaid Orders</Text>
            <View className="gap-3">
              {getUnpaidSales().map((sale) => (
                <View key={sale.id} className="bg-white rounded-2xl p-4">
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-gray-900 font-bold text-base">
                        {sale.buyerName}
                      </Text>
                      <Text className="text-gray-500 text-sm mt-1">
                        {sale.saleDate} • {sale.items?.length || 1} item(s)
                      </Text>
                    </View>
                    <View
                      className={`px-2.5 py-1 rounded-full ${
                        sale.paymentStatus === "unpaid" ? "bg-red-100" : "bg-yellow-100"
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          sale.paymentStatus === "unpaid" ? "text-red-700" : "text-yellow-700"
                        }`}
                      >
                        {sale.paymentStatus === "unpaid" ? "Unpaid" : "Partial"}
                      </Text>
                    </View>
                  </View>

                  <View className="border-t border-gray-100 pt-3">
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-gray-600 text-sm">Total:</Text>
                      <Text className="text-gray-900 font-semibold">
                        {formatCurrency(sale.totalAmount || sale.price, currency)}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-gray-600 text-sm">Paid:</Text>
                      <Text className="text-green-600 font-semibold">
                        {formatCurrency(sale.amountPaid || 0, currency)}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between mb-3">
                      <Text className="text-gray-600 text-sm">Due:</Text>
                      <Text className="text-red-600 font-bold">
                        {formatCurrency(sale.amountDue || sale.totalAmount || sale.price, currency)}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => handleOpenUnpaidPayment(sale)}
                      className="bg-green-600 rounded-xl py-2.5 items-center active:opacity-80"
                    >
                      <Text className="text-white font-semibold text-sm">Complete Payment</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Add Device Modal */}
      <Modal
        visible={showAddDevice}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddDevice(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Add Device</Text>
            <Pressable onPress={() => setShowAddDevice(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
            <View className="px-5 pt-5">
              {/* Model Picker */}
              <Text className="text-gray-600 font-semibold mb-2 ml-1">iPhone Model</Text>
              <Pressable
                onPress={() => setShowModelPicker(!showModelPicker)}
                className="bg-white rounded-2xl p-4 flex-row items-center justify-between mb-3"
              >
                <Text className={selectedModel ? "text-gray-900 font-medium" : "text-gray-400"}>
                  {selectedModel || "Select model"}
                </Text>
                <Ionicons
                  name={showModelPicker ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#9ca3af"
                />
              </Pressable>

              {showModelPicker && (
                <View className="bg-white rounded-2xl mb-3 max-h-64 overflow-hidden">
                  <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
                    {/* iPhone Models */}
                    {iPhoneModels.map((device) => (
                      <Pressable
                        key={device.model}
                        onPress={() => {
                          setSelectedModel(device.model);
                          setSelectedStorage("");
                          setSelectedColor("");
                          setShowModelPicker(false);
                        }}
                        className={`p-4 border-b border-gray-100 ${
                          selectedModel === device.model ? "bg-blue-50" : ""
                        }`}
                      >
                        <Text
                          className={
                            selectedModel === device.model
                              ? "text-blue-600 font-semibold"
                              : "text-gray-900"
                          }
                        >
                          {device.model}
                        </Text>
                      </Pressable>
                    ))}

                    {/* Divider */}
                    {inventory.filter((item) => item.quantity > 0).length > 0 && (
                      <View className="border-t-2 border-gray-200 px-4 py-2">
                        <Text className="text-xs font-bold text-gray-500">OTHER ITEMS</Text>
                      </View>
                    )}

                    {/* Custom Items from Inventory - Only in stock */}
                    {inventory
                      .filter((item) => item.quantity > 0)
                      .map((item) => (
                        <Pressable
                          key={`custom-${item.id}`}
                          onPress={() => {
                            setSelectedModel(item.model);
                            setSelectedStorage(item.storage);
                            setSelectedColor(item.color);
                            setShowModelPicker(false);
                          }}
                          className={`p-4 border-b border-gray-100 ${
                            selectedModel === item.model ? "bg-blue-50" : ""
                          }`}
                        >
                          <Text
                            className={
                              selectedModel === item.model
                                ? "text-blue-600 font-semibold"
                                : "text-gray-900"
                            }
                          >
                            {item.model} ({item.storage}, {item.color})
                          </Text>
                          <Text className="text-emerald-600 text-xs font-semibold mt-1">
                            {item.quantity} in stock
                          </Text>
                        </Pressable>
                      ))}
                  </ScrollView>
                </View>
              )}

              {/* Storage */}
              {selectedDevice && (
                <View className="mb-3">
                  <Text className="text-gray-600 font-semibold mb-2 ml-1">Storage</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {selectedDevice.storageOptions.map((storage) => {
                      // Check availability across all colors for this storage
                      const hasStock = selectedDevice.colorOptions.some(color => {
                        const item = getInventoryItem(selectedModel, storage, color, selectedCondition);
                        return item && item.quantity > 0;
                      });

                      return (
                        <Pressable
                          key={storage}
                          onPress={() => setSelectedStorage(storage)}
                          className={`px-4 py-2.5 rounded-xl ${
                            selectedStorage === storage ? "bg-gray-900" : hasStock ? "bg-white" : "bg-gray-200"
                          }`}
                          disabled={!hasStock}
                        >
                          <Text
                            className={
                              selectedStorage === storage
                                ? "text-white font-semibold"
                                : hasStock ? "text-gray-700" : "text-gray-400"
                            }
                          >
                            {storage} {!hasStock && "(Sold Out)"}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Custom Item Info */}
              {isCustomItem && customItem && (
                <View className="mb-3">
                  <View className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
                    <Text className="text-gray-600 font-semibold mb-2">Item Details</Text>
                    <View className="gap-2">
                      <View className="flex-row justify-between">
                        <Text className="text-gray-600">Storage:</Text>
                        <Text className="text-gray-900 font-semibold">{customItem.storage}</Text>
                      </View>
                      <View className="flex-row justify-between">
                        <Text className="text-gray-600">Color:</Text>
                        <Text className="text-gray-900 font-semibold">{customItem.color}</Text>
                      </View>
                      <View className="flex-row justify-between">
                        <Text className="text-gray-600">In Stock:</Text>
                        <Text className={`font-semibold ${customItem.quantity > 0 ? "text-green-600" : "text-red-600"}`}>
                          {customItem.quantity}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* Color */}
              {selectedDevice && selectedStorage && (
                <View className="mb-3">
                  <Text className="text-gray-600 font-semibold mb-2 ml-1">Color</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {selectedDevice.colorOptions.map((color) => {
                      const item = getInventoryItem(selectedModel, selectedStorage, color, selectedCondition);
                      const quantity = item?.quantity || 0;
                      const isAvailable = quantity > 0;

                      return (
                        <Pressable
                          key={color}
                          onPress={() => setSelectedColor(color)}
                          className={`px-4 py-2.5 rounded-xl ${
                            selectedColor === color ? "bg-gray-900" : isAvailable ? "bg-white" : "bg-gray-200"
                          }`}
                          disabled={!isAvailable}
                        >
                          <View>
                            <Text
                              className={
                                selectedColor === color
                                  ? "text-white font-semibold"
                                  : isAvailable ? "text-gray-700" : "text-gray-400"
                              }
                            >
                              {color}
                            </Text>
                            {isAvailable ? (
                              <Text
                                className={`text-xs mt-0.5 ${
                                  selectedColor === color ? "text-blue-200" : "text-gray-500"
                                }`}
                              >
                                {quantity} remaining
                              </Text>
                            ) : (
                              <Text className="text-xs mt-0.5 text-red-500 font-medium">
                                Sold Out
                              </Text>
                            )}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Condition */}
              <View className="mb-3">
                <Text className="text-gray-600 font-semibold mb-2 ml-1">Condition</Text>
                <View className="flex-row gap-2">
                  {(["New", "Refurbished", "Used"] as const).map((cond) => (
                    <Pressable
                      key={cond}
                      onPress={() => setSelectedCondition(cond)}
                      className={`flex-1 py-3 rounded-xl items-center ${
                        selectedCondition === cond ? "bg-gray-900" : "bg-white"
                      }`}
                    >
                      <Text
                        className={
                          selectedCondition === cond ? "text-white font-semibold" : "text-gray-700"
                        }
                      >
                        {cond}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <Pressable
                onPress={handleAddDevice}
                className="bg-blue-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
              >
                <Text className="text-white text-lg font-bold">Add to Cart</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Add Accessory Modal */}
      <Modal
        visible={showAddAccessory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddAccessory(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Add Accessory</Text>
            <Pressable onPress={() => setShowAddAccessory(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
            <View className="px-5 pt-5">
              {accessories.filter((a) => a.quantity > 0).length === 0 ? (
                <View className="bg-white rounded-2xl p-8 items-center">
                  <Ionicons name="hardware-chip-outline" size={48} color="#d1d5db" />
                  <Text className="text-gray-400 mt-3">No accessories in stock</Text>
                </View>
              ) : (
                <View className="gap-3">
                  {accessories
                    .filter((accessory) => accessory.quantity > 0)
                    .map((accessory) => (
                      <Pressable
                        key={accessory.id}
                        onPress={() => handleAddAccessory(accessory)}
                        className="bg-white rounded-2xl p-4 active:opacity-80"
                      >
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <Text className="text-gray-900 font-bold text-base">
                              {accessory.name}
                            </Text>
                            <Text className="text-emerald-600 text-sm font-semibold mt-1">
                              {accessory.quantity} in stock
                            </Text>
                          </View>
                          <Text className="text-gray-900 font-bold text-lg">
                            {formatCurrency(accessory.price, currency)}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Buyer Picker Modal */}
      <Modal
        visible={showBuyerPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowBuyerPicker(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Select Customer</Text>
            <Pressable onPress={() => setShowBuyerPicker(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          {!showNewBuyerForm ? (
            <View className="flex-1">
              <View className="px-5 pt-3 pb-3 bg-white border-b border-gray-100">
                <View className="flex-row items-center bg-gray-100 rounded-xl px-3">
                  <Ionicons name="search" size={18} color="#9ca3af" />
                  <TextInput
                    value={buyerSearch}
                    onChangeText={setBuyerSearch}
                    placeholder="Search customers..."
                    className="flex-1 py-3 px-2 text-gray-900"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <ScrollView className="flex-1">
                <View className="px-5 pt-3">
                  <Pressable
                    onPress={() => setShowNewBuyerForm(true)}
                    className="bg-green-600 rounded-2xl p-4 flex-row items-center justify-center mb-3 active:opacity-80"
                  >
                    <Ionicons name="add-circle" size={22} color="white" />
                    <Text className="text-white font-semibold ml-2">Add New Customer</Text>
                  </Pressable>

                  <View className="gap-3">
                    {filteredBuyers.map((buyer) => (
                      <Pressable
                        key={buyer.id}
                        onPress={() => {
                          setSelectedBuyer(buyer);
                          setShowBuyerPicker(false);
                          setBuyerSearch("");
                        }}
                        className="bg-white rounded-2xl p-4 flex-row items-center active:opacity-80"
                      >
                        <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                          <Text className="text-blue-600 font-bold text-lg">
                            {buyer.name.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <View className="ml-3 flex-1">
                          <Text className="text-gray-900 font-semibold">{buyer.name}</Text>
                          <Text className="text-gray-500 text-sm">{buyer.phone}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
                      </Pressable>
                    ))}
                  </View>
                </View>
              </ScrollView>
            </View>
          ) : (
            <ScrollView className="flex-1">
              <View className="px-5 pt-5">
                <TextInput
                  value={newBuyerName}
                  onChangeText={setNewBuyerName}
                  placeholder="Full Name *"
                  className="bg-white rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  value={newBuyerPhone}
                  onChangeText={setNewBuyerPhone}
                  placeholder="Phone Number *"
                  keyboardType="phone-pad"
                  className="bg-white rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  value={newBuyerEmail}
                  onChangeText={setNewBuyerEmail}
                  placeholder="Email (optional)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="bg-white rounded-xl px-4 py-3.5 text-gray-900 mb-3"
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  value={newBuyerAddress}
                  onChangeText={setNewBuyerAddress}
                  placeholder="Address (optional)"
                  multiline
                  className="bg-white rounded-xl px-4 py-3.5 text-gray-900 mb-4"
                  placeholderTextColor="#9ca3af"
                />
                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => setShowNewBuyerForm(false)}
                    className="flex-1 py-3.5 bg-gray-200 rounded-xl items-center"
                  >
                    <Text className="text-gray-700 font-semibold">Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleCreateBuyer}
                    className="flex-1 py-3.5 bg-blue-600 rounded-xl items-center"
                  >
                    <Text className="text-white font-semibold">Create</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* IMEI Modal */}
      <Modal
        visible={showIMEIModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowIMEIModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 bg-gray-50"
        >
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Enter IMEI Numbers</Text>
            <Pressable onPress={() => setShowIMEIModal(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
            <View className="px-5 pt-5">
              {getDeviceCartItems().map((item) => (
                <View key={item.id} className="mb-5">
                  <View className="bg-blue-50 rounded-xl p-3 mb-3">
                    <Text className="text-blue-900 font-bold">{item.name}</Text>
                    <Text className="text-blue-700 text-sm">Quantity: {item.quantity}</Text>
                  </View>

                  {Array.from({ length: item.quantity }).map((_, index) => {
                    const key = `${item.id}-${index}`;
                    // Check if this is an iPhone model
                    const isIphone = iPhoneModels.some((model) => model.model === item.name);
                    return (
                      <View key={key} className="bg-white rounded-2xl p-4 mb-3">
                        <Text className="text-gray-700 font-semibold mb-3">
                          Device #{index + 1}
                        </Text>

                        <Text className="text-gray-600 text-sm font-medium mb-2">IMEI 1 *</Text>
                        <TextInput
                          ref={(ref) => {
                            imeiRefs.current[key] = ref;
                          }}
                          value={imeiInputs[key]?.imei || ""}
                          onChangeText={(text) => {
                            setImeiInputs({
                              ...imeiInputs,
                              [key]: {
                                ...imeiInputs[key],
                                imei: text,
                                imei2: imeiInputs[key]?.imei2 || "",
                                serial: imeiInputs[key]?.serial || "",
                              },
                            });

                            // Auto-advance when 15 digits entered
                            if (text.length === 15) {
                              const nextKey = getNextIMEIFieldKey(key);
                              if (nextKey) {
                                setTimeout(() => {
                                  imeiRefs.current[nextKey]?.focus();
                                }, 100);
                              }
                            }
                          }}
                          placeholder="Enter 15-digit IMEI"
                          keyboardType="numeric"
                          maxLength={15}
                          className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-3"
                          placeholderTextColor="#9ca3af"
                          autoFocus={index === 0 && item === getDeviceCartItems()[0]}
                        />

                        {/* IMEI 2 - Only for non-iPhone items */}
                        {!isIphone && (
                          <>
                            <Text className="text-gray-600 text-sm font-medium mb-2">
                              IMEI 2 (Optional)
                            </Text>
                            <TextInput
                              value={imeiInputs[key]?.imei2 || ""}
                              onChangeText={(text) => {
                                setImeiInputs({
                                  ...imeiInputs,
                                  [key]: {
                                    ...imeiInputs[key],
                                    imei: imeiInputs[key]?.imei || "",
                                    imei2: text,
                                    serial: imeiInputs[key]?.serial || "",
                                  },
                                });
                              }}
                              placeholder="Enter 15-digit IMEI (optional)"
                              keyboardType="numeric"
                              maxLength={15}
                              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 mb-3"
                              placeholderTextColor="#9ca3af"
                            />
                          </>
                        )}

                        {/* Serial Number - Only for non-iPhone items */}
                        {!isIphone && (
                          <>
                            <Text className="text-gray-600 text-sm font-medium mb-2">
                              Serial Number (Optional)
                            </Text>
                            <TextInput
                              value={imeiInputs[key]?.serial || ""}
                              onChangeText={(text) => {
                                setImeiInputs({
                                  ...imeiInputs,
                                  [key]: {
                                    ...imeiInputs[key],
                                    imei: imeiInputs[key]?.imei || "",
                                    imei2: imeiInputs[key]?.imei2 || "",
                                    serial: text,
                                  },
                                });
                              }}
                              placeholder="Enter serial number (optional)"
                              autoCapitalize="characters"
                              className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900"
                              placeholderTextColor="#9ca3af"
                            />
                          </>
                        )}
                      </View>
                    );
                  })}
                </View>
              ))}

              <Pressable
                onPress={proceedToPayment}
                className="bg-blue-600 rounded-2xl py-4 items-center mt-2 active:opacity-80"
              >
                <Text className="text-white text-lg font-bold">Continue to Payment</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 bg-gray-50"
        >
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Payment</Text>
            <Pressable onPress={() => setShowPaymentModal(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 120 }}
            keyboardShouldPersistTaps="handled"
          >
            <View className="px-5 pt-5">
              {/* Summary */}
              <View className="bg-white rounded-2xl p-4 mb-5">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-gray-600">Total Amount:</Text>
                  <Text className="text-gray-900 font-bold text-xl">
                    {formatCurrency(getCartTotal(), currency)}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-gray-600">Paid:</Text>
                  <Text className="text-green-600 font-bold text-lg">
                    {formatCurrency(getTotalPaid(), currency)}
                  </Text>
                </View>
                <View className="h-px bg-gray-200 my-2" />
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-900 font-semibold">Remaining:</Text>
                  <Text className="text-red-600 font-bold text-xl">
                    {formatCurrency(getCartTotal() - getTotalPaid(), currency)}
                  </Text>
                </View>
              </View>

              {/* Payment Method */}
              <Text className="text-gray-700 font-semibold mb-3">Add Payment</Text>
              <View className="flex-row gap-2 mb-3">
                <Pressable
                  onPress={() => setCurrentPaymentMethod("cash")}
                  className={`flex-1 py-3 rounded-xl items-center ${
                    currentPaymentMethod === "cash" ? "bg-green-600" : "bg-white"
                  }`}
                >
                  <Text
                    className={
                      currentPaymentMethod === "cash"
                        ? "text-white font-semibold"
                        : "text-gray-700"
                    }
                  >
                    Cash
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setCurrentPaymentMethod("mobile_money")}
                  className={`flex-1 py-3 rounded-xl items-center ${
                    currentPaymentMethod === "mobile_money" ? "bg-blue-600" : "bg-white"
                  }`}
                >
                  <Text
                    className={
                      currentPaymentMethod === "mobile_money"
                        ? "text-white font-semibold"
                        : "text-gray-700"
                    }
                  >
                    Mobile Money
                  </Text>
                </Pressable>
              </View>

              {/* Amount Input */}
              <View className="bg-white rounded-2xl p-4 mb-3">
                <Text className="text-gray-600 font-semibold mb-2">Amount</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4">
                  <Text className="text-gray-500 text-lg font-medium">$</Text>
                  <TextInput
                    value={currentPaymentAmount}
                    onChangeText={setCurrentPaymentAmount}
                    placeholder="0"
                    keyboardType="numeric"
                    className="flex-1 py-3.5 px-2 text-gray-900 text-lg font-semibold"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <Pressable
                onPress={addPayment}
                className="bg-gray-900 rounded-2xl py-3.5 items-center mb-5 active:opacity-80"
              >
                <Text className="text-white text-base font-bold">Add Payment</Text>
              </Pressable>

              {/* Payments List */}
              {payments.length > 0 && (
                <>
                  <Text className="text-gray-700 font-semibold mb-3">Payments</Text>
                  <View className="gap-2 mb-5">
                    {payments.map((payment) => (
                      <View
                        key={payment.id}
                        className="bg-white rounded-xl p-3 flex-row items-center justify-between"
                      >
                        <View className="flex-row items-center gap-3">
                          <View
                            className={`w-10 h-10 rounded-full items-center justify-center ${
                              payment.method === "cash" ? "bg-green-100" : "bg-blue-100"
                            }`}
                          >
                            <Ionicons
                              name={payment.method === "cash" ? "cash" : "phone-portrait"}
                              size={18}
                              color={payment.method === "cash" ? "#16a34a" : "#2563eb"}
                            />
                          </View>
                          <View>
                            <Text className="text-gray-900 font-semibold">
                              {payment.method === "cash" ? "Cash" : "Mobile Money"}
                            </Text>
                            <Text className="text-gray-500 text-sm">
                              {formatCurrency(payment.amount, currency)}
                            </Text>
                          </View>
                        </View>
                        <Pressable
                          onPress={() => removePayment(payment.id)}
                          className="p-2 bg-red-50 rounded-lg"
                        >
                          <Ionicons name="trash-outline" size={16} color="#dc2626" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {/* Complete Sale Button */}
              <View className="mt-5">
                <Pressable
                  onPress={() => {
                    console.log("Complete Sale button tapped");
                    Keyboard.dismiss();
                    setTimeout(() => completeSale(), 100);
                  }}
                  className="bg-green-600 rounded-2xl py-5 items-center active:opacity-80 shadow-lg"
                >
                  <Text className="text-white text-xl font-bold">Complete Sale</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Unpaid Payment Modal */}
      <Modal
        visible={showUnpaidPaymentModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowUnpaidPaymentModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 bg-gray-50"
        >
          <View className="px-5 pt-12 pb-3 flex-row items-center justify-between bg-white">
            <Text className="text-2xl font-bold text-gray-900">Complete Payment</Text>
            <Pressable onPress={() => setShowUnpaidPaymentModal(false)} className="p-2">
              <Ionicons name="close" size={28} color="#6b7280" />
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 120 }}
            keyboardShouldPersistTaps="handled"
          >
            <View className="px-5 pt-5">
              {selectedUnpaidSale && (
                <>
                  {/* Order Details */}
                  <View className="bg-white rounded-2xl p-4 mb-5">
                    <Text className="text-gray-900 font-bold text-lg mb-3">Order Details</Text>
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-gray-600">Customer:</Text>
                      <Text className="text-gray-900 font-semibold">
                        {selectedUnpaidSale.buyerName}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-gray-600">Date:</Text>
                      <Text className="text-gray-900 font-semibold">
                        {selectedUnpaidSale.saleDate}
                      </Text>
                    </View>
                    <View className="border-t border-gray-100 mt-3 pt-3">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-gray-600">Total Amount:</Text>
                        <Text className="text-gray-900 font-bold text-xl">
                          {formatCurrency(selectedUnpaidSale.totalAmount || selectedUnpaidSale.price, currency)}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-gray-600">Previously Paid:</Text>
                        <Text className="text-green-600 font-semibold">
                          {formatCurrency(selectedUnpaidSale.amountPaid || 0, currency)}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-gray-600">New Payments:</Text>
                        <Text className="text-blue-600 font-semibold">
                          {formatCurrency(getTotalUnpaidPaid(), currency)}
                        </Text>
                      </View>
                      <View className="border-t border-gray-200 mt-2 pt-2">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-gray-900 font-bold">Remaining Due:</Text>
                          <Text className="text-red-600 font-bold text-xl">
                            {formatCurrency(
                              Math.max(
                                0,
                                (selectedUnpaidSale.totalAmount || selectedUnpaidSale.price) -
                                  (selectedUnpaidSale.amountPaid || 0) -
                                  getTotalUnpaidPaid()
                              ),
                              currency
                            )}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Add Payment Section */}
                  <View className="bg-white rounded-2xl p-4 mb-5">
                    <Text className="text-gray-900 font-bold text-lg mb-3">Add Payment</Text>

                    {/* Payment Method */}
                    <Text className="text-gray-600 font-semibold mb-2 ml-1">Payment Method</Text>
                    <View className="flex-row gap-2 mb-4">
                      <Pressable
                        onPress={() => setCurrentPaymentMethod("cash")}
                        className={`flex-1 py-3 rounded-xl items-center ${
                          currentPaymentMethod === "cash" ? "bg-green-600" : "bg-gray-100"
                        }`}
                      >
                        <Text
                          className={
                            currentPaymentMethod === "cash" ? "text-white font-semibold" : "text-gray-700"
                          }
                        >
                          Cash
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setCurrentPaymentMethod("mobile_money")}
                        className={`flex-1 py-3 rounded-xl items-center ${
                          currentPaymentMethod === "mobile_money" ? "bg-blue-600" : "bg-gray-100"
                        }`}
                      >
                        <Text
                          className={
                            currentPaymentMethod === "mobile_money"
                              ? "text-white font-semibold"
                              : "text-gray-700"
                          }
                        >
                          Mobile Money
                        </Text>
                      </Pressable>
                    </View>

                    {/* Amount */}
                    <Text className="text-gray-600 font-semibold mb-2 ml-1">Amount</Text>
                    <TextInput
                      value={currentPaymentAmount}
                      onChangeText={setCurrentPaymentAmount}
                      placeholder="Enter amount"
                      keyboardType="decimal-pad"
                      className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-4"
                      placeholderTextColor="#9ca3af"
                    />

                    <Pressable
                      onPress={addUnpaidPayment}
                      className="bg-gray-900 rounded-2xl py-3.5 items-center active:opacity-80"
                    >
                      <Text className="text-white text-base font-bold">Add Payment</Text>
                    </Pressable>
                  </View>

                  {/* Payments List */}
                  {unpaidPayments.length > 0 && (
                    <View className="bg-white rounded-2xl p-4 mb-5">
                      <Text className="text-gray-700 font-semibold mb-3">New Payments</Text>
                      <View className="gap-2">
                        {unpaidPayments.map((payment) => (
                          <View
                            key={payment.id}
                            className="bg-gray-50 rounded-xl p-3 flex-row items-center justify-between"
                          >
                            <View className="flex-row items-center gap-3">
                              <View
                                className={`w-10 h-10 rounded-full items-center justify-center ${
                                  payment.method === "cash" ? "bg-green-100" : "bg-blue-100"
                                }`}
                              >
                                <Ionicons
                                  name={payment.method === "cash" ? "cash" : "phone-portrait"}
                                  size={18}
                                  color={payment.method === "cash" ? "#16a34a" : "#2563eb"}
                                />
                              </View>
                              <View>
                                <Text className="text-gray-900 font-semibold">
                                  {payment.method === "cash" ? "Cash" : "Mobile Money"}
                                </Text>
                                <Text className="text-gray-500 text-sm">
                                  {formatCurrency(payment.amount, currency)}
                                </Text>
                              </View>
                            </View>
                            <Pressable
                              onPress={() => removeUnpaidPayment(payment.id)}
                              className="p-2 bg-red-50 rounded-lg"
                            >
                              <Ionicons name="trash-outline" size={16} color="#dc2626" />
                            </Pressable>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Complete Payment Button */}
                  <View className="mt-5">
                    <Pressable
                      onPress={() => {
                        console.log("Complete Unpaid Payment button tapped");
                        Keyboard.dismiss();
                        setTimeout(() => completeUnpaidSalePayment(), 100);
                      }}
                      className="bg-green-600 rounded-2xl py-5 items-center active:opacity-80 shadow-lg"
                    >
                      <Text className="text-white text-xl font-bold">Update Payment</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Success Modal with Print Option */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowSuccessModal(false);
          setCompletedSale(null);
        }}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className="w-14 h-14 bg-green-100 rounded-full items-center justify-center self-center mb-4">
              <Ionicons name="checkmark-circle" size={32} color="#16a34a" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              Sale Completed!
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              The sale has been saved successfully. Would you like to print a receipt?
            </Text>

            <View className="gap-3">
              <Pressable
                onPress={handlePrintReceipt}
                disabled={printingReceipt}
                className="bg-blue-600 rounded-xl py-3.5 items-center active:opacity-80 flex-row justify-center"
              >
                <Ionicons name="print" size={20} color="white" />
                <Text className="text-white font-bold text-base ml-2">
                  {printingReceipt ? "Generating..." : "Print Receipt"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleShareReceipt}
                disabled={printingReceipt}
                className="bg-green-600 rounded-xl py-3.5 items-center active:opacity-80 flex-row justify-center"
              >
                <Ionicons name="share" size={20} color="white" />
                <Text className="text-white font-bold text-base ml-2">
                  {printingReceipt ? "Generating..." : "Share Receipt"}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowSuccessModal(false);
                  setCompletedSale(null);
                }}
                className="bg-gray-100 rounded-xl py-3.5 items-center active:opacity-80"
              >
                <Text className="text-gray-700 font-bold text-base">Continue Without Receipt</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Payment Confirmation Modal */}
      <Modal
        visible={showPaymentConfirmation}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPaymentConfirmation(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className="w-14 h-14 bg-orange-100 rounded-full items-center justify-center self-center mb-4">
              <Ionicons name="alert-circle" size={32} color="#ea580c" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              Incomplete Payment
            </Text>
            <Text className="text-gray-600 text-center mb-2">
              This order is not fully paid. The remaining balance will be recorded as unpaid.
            </Text>

            <View className="bg-orange-50 rounded-xl p-4 mb-6 mt-2">
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-700">Total Amount:</Text>
                <Text className="text-gray-900 font-bold">{formatCurrency(getCartTotal(), currency)}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-700">Amount Paid:</Text>
                <Text className="text-green-600 font-bold">{formatCurrency(getTotalPaid(), currency)}</Text>
              </View>
              <View className="flex-row justify-between border-t border-orange-200 pt-2">
                <Text className="text-gray-700 font-semibold">Amount Due:</Text>
                <Text className="text-red-600 font-bold">{formatCurrency(getCartTotal() - getTotalPaid(), currency)}</Text>
              </View>
            </View>

            <Text className="text-gray-600 text-center mb-6 text-sm">
              Do you want to complete this order with partial payment or go back to add more payments?
            </Text>

            <View className="gap-3">
              <Pressable
                onPress={finalizeSale}
                className="bg-orange-600 rounded-xl py-3.5 items-center active:opacity-80"
              >
                <Text className="text-white font-bold text-base">Confirm Unpaid Order</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowPaymentConfirmation(false);
                  setTimeout(() => {
                    setShowPaymentModal(true);
                  }, 100);
                }}
                className="bg-gray-100 rounded-xl py-3.5 items-center active:opacity-80"
              >
                <Text className="text-gray-700 font-bold text-base">Go Back to Payment</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal
        visible={showError}
        transparent
        animationType="fade"
        onRequestClose={() => setShowError(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center self-center mb-4">
              <Ionicons name="information-circle" size={28} color="#2563eb" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              {errorMessage.includes("successfully") ? "Success" : "Notice"}
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              {errorMessage}
            </Text>
            <Pressable
              onPress={() => setShowError(false)}
              className="bg-gray-900 rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-white font-bold text-base">OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
