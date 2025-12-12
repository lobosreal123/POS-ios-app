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
import { LinearGradient } from "expo-linear-gradient";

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
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [showUnpaidPaymentModal, setShowUnpaidPaymentModal] = useState(false);
  const [selectedUnpaidSale, setSelectedUnpaidSale] = useState<Sale | null>(null);
  const [unpaidCashAmount, setUnpaidCashAmount] = useState("");
  const [unpaidMobileMoneyAmount, setUnpaidMobileMoneyAmount] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [printingReceipt, setPrintingReceipt] = useState(false);
  const [showPaymentConfirmation, setShowPaymentConfirmation] = useState(false);
  const [showCustomerPrompt, setShowCustomerPrompt] = useState(false);
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null);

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
  const [cashAmount, setCashAmount] = useState("");
  const [mobileMoneyAmount, setMobileMoneyAmount] = useState("");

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

  // Clean up timer when modal closes
  useEffect(() => {
    if (!showSuccessModal && autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  }, [showSuccessModal]);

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
    setMessageType("error");
    setShowError(true);
  };

  const showSuccessMessage = (message: string) => {
    setErrorMessage(message);
    setMessageType("success");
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
    return (parseFloat(cashAmount) || 0) + (parseFloat(mobileMoneyAmount) || 0);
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
    // If no customer selected, show prompt to add or skip
    if (!selectedBuyer) {
      setShowCustomerPrompt(true);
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

  const proceedWithUnspecifiedCustomer = () => {
    // Create an "Unspecified Customer" buyer entry
    const unspecifiedBuyer: Buyer = {
      id: "unspecified-" + uuidv4(),
      name: "Unspecified Customer",
      createdAt: new Date().toISOString(),
    };
    setSelectedBuyer(unspecifiedBuyer);
    setShowCustomerPrompt(false);

    // Continue the flow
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

  const buildPaymentsArray = () => {
    const paymentsArray: Payment[] = [];
    const cash = parseFloat(cashAmount) || 0;
    const mobileMoney = parseFloat(mobileMoneyAmount) || 0;

    if (cash > 0) {
      paymentsArray.push({
        id: uuidv4(),
        method: "cash",
        amount: cash,
        timestamp: new Date().toISOString(),
      });
    }

    if (mobileMoney > 0) {
      paymentsArray.push({
        id: uuidv4(),
        method: "mobile_money",
        amount: mobileMoney,
        timestamp: new Date().toISOString(),
      });
    }

    return paymentsArray;
  };

  const completeSale = (overrideOverpayment = false) => {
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

    // Check if payment is overpaid and show warning (unless override)
    if (amountPaid > totalAmount && !overrideOverpayment) {
      console.log("Payment overpaid, showing error");
      showErrorModal(`Overpayment detected: ${formatCurrency(amountPaid - totalAmount, currency)}. Please adjust amounts or use Override button.`);
      return;
    }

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

    // Build payments array from cash and mobile money inputs
    const paymentsArray = buildPaymentsArray();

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
      payments: paymentsArray,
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
    setCashAmount("");
    setMobileMoneyAmount("");
    setImeiInputs({});
    setShowPaymentModal(false);
    setShowPaymentConfirmation(false);

    // Show success modal with print option
    setShowSuccessModal(true);
  };

  const handleOpenUnpaidPayment = (sale: Sale) => {
    setSelectedUnpaidSale(sale);
    setUnpaidCashAmount("");
    setUnpaidMobileMoneyAmount("");
    setShowUnpaidPaymentModal(true);
  };

  const getTotalUnpaidPaid = () => {
    return (parseFloat(unpaidCashAmount) || 0) + (parseFloat(unpaidMobileMoneyAmount) || 0);
  };

  const buildUnpaidPaymentsArray = () => {
    const paymentsArray: Payment[] = [];
    const cash = parseFloat(unpaidCashAmount) || 0;
    const mobileMoney = parseFloat(unpaidMobileMoneyAmount) || 0;

    if (cash > 0) {
      paymentsArray.push({
        id: uuidv4(),
        method: "cash",
        amount: cash,
        timestamp: new Date().toISOString(),
      });
    }

    if (mobileMoney > 0) {
      paymentsArray.push({
        id: uuidv4(),
        method: "mobile_money",
        amount: mobileMoney,
        timestamp: new Date().toISOString(),
      });
    }

    return paymentsArray;
  };

  const completeUnpaidSalePayment = (overrideOverpayment = false) => {
    if (!selectedUnpaidSale) return;

    const totalAmount = selectedUnpaidSale.totalAmount || 0;
    const previousPaid = selectedUnpaidSale.amountPaid || 0;
    const newPayments = getTotalUnpaidPaid();
    const totalPaid = previousPaid + newPayments;
    const amountDue = totalAmount - totalPaid;

    // Check for overpayment (unless override)
    if (totalPaid > totalAmount && !overrideOverpayment) {
      showErrorModal(`Overpayment detected: ${formatCurrency(totalPaid - totalAmount, currency)}. Please adjust amounts or use Override button.`);
      return;
    }

    let paymentStatus: "paid" | "unpaid" | "partial";
    if (amountDue <= 0) {
      paymentStatus = "paid";
    } else if (totalPaid > 0) {
      paymentStatus = "partial";
    } else {
      paymentStatus = "unpaid";
    }

    // Build new payments array and combine with existing
    const newPaymentsArray = buildUnpaidPaymentsArray();
    const allPayments = [...(selectedUnpaidSale.payments || []), ...newPaymentsArray];

    updateSale(selectedUnpaidSale.id, {
      payments: allPayments,
      amountPaid: totalPaid,
      amountDue: Math.max(0, amountDue),
      paymentStatus,
    });

    setShowUnpaidPaymentModal(false);
    setSelectedUnpaidSale(null);
    setUnpaidCashAmount("");
    setUnpaidMobileMoneyAmount("");
    showSuccessMessage("Payment updated successfully!");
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

      // Start 5-second auto-close timer after print is clicked
      autoCloseTimerRef.current = setTimeout(() => {
        setShowSuccessModal(false);
        setCompletedSale(null);
      }, 5000);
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

      // Start 5-second auto-close timer after share is clicked
      autoCloseTimerRef.current = setTimeout(() => {
        setShowSuccessModal(false);
        setCompletedSale(null);
      }, 5000);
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

      {/* Add Device Modal - Dashboard Style */}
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
              {/* In Stock Devices - Dashboard Style Grid */}
              {inventory.filter((item) => item.quantity > 0).length === 0 ? (
                <View className="bg-white rounded-2xl p-8 items-center">
                  <Ionicons name="cube-outline" size={48} color="#d1d5db" />
                  <Text className="text-gray-400 mt-3 text-center">No devices in stock</Text>
                  <Text className="text-gray-400 text-sm text-center mt-1">
                    Add devices in Admin Panel
                  </Text>
                </View>
              ) : (
                <View className="bg-white rounded-2xl overflow-hidden">
                  {inventory
                    .filter((item) => item.quantity > 0)
                    .map((device, index, arr) => (
                      <View
                        key={device.id}
                        className={`p-4 ${index < arr.length - 1 ? "border-b border-gray-100" : ""}`}
                      >
                        <View className="flex-row items-center">
                          <View className="w-12 h-12 bg-emerald-100 rounded-xl items-center justify-center">
                            <Ionicons name="phone-portrait" size={24} color="#059669" />
                          </View>
                          <View className="flex-1 ml-3">
                            <Text className="text-gray-900 font-bold text-base" numberOfLines={1}>
                              {device.model}
                            </Text>
                            <Text className="text-gray-500 text-sm mt-0.5" numberOfLines={1}>
                              {device.storage} • {device.color} • {device.condition}
                            </Text>
                          </View>
                        </View>
                        <View className="mt-3 flex-row items-center justify-between">
                          <View>
                            <Text className="text-emerald-600 text-xs font-semibold">
                              {device.quantity} in stock
                            </Text>
                            <Text className="text-gray-900 font-bold text-base mt-0.5">
                              {formatCurrency(device.price, currency)}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => {
                              const cartItem: CartItem = {
                                id: uuidv4(),
                                type: "device",
                                name: `${device.model} ${device.storage} ${device.color}`,
                                price: device.price,
                                quantity: 1,
                                details: {
                                  model: device.model,
                                  storage: device.storage,
                                  color: device.color,
                                  condition: device.condition,
                                },
                              };
                              addToCart(cartItem);
                              setShowAddDevice(false);
                            }}
                            className="px-4 py-2.5 bg-blue-600 rounded-xl items-center flex-row active:opacity-80"
                          >
                            <Ionicons name="add" size={18} color="white" />
                            <Text className="text-white font-semibold ml-1">Add</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                </View>
              )}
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
              <Text className="text-xl font-bold text-white">Payment</Text>
              <Pressable
                onPress={() => setShowPaymentModal(false)}
                className="w-8 h-8 bg-slate-700 rounded-full items-center justify-center"
              >
                <Ionicons name="close" size={20} color="#94a3b8" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              {(() => {
                const totalPaid = getTotalPaid();
                const remaining = getCartTotal() - totalPaid;
                const isOverpaid = totalPaid > getCartTotal();
                const isFullyPaid = totalPaid >= getCartTotal();
                const hasPayment = totalPaid > 0;

                return (
                  <>
                    {/* Total Amount Display */}
                    <View className="p-4 bg-white/10 rounded-2xl border border-white/20 mb-4">
                      <Text className="text-slate-400 text-sm mb-1">Total Amount</Text>
                      <Text className="text-white text-2xl font-bold">
                        {formatCurrency(getCartTotal(), currency)}
                      </Text>
                    </View>

                    {/* Cash Input */}
                    <View className="mb-4">
                      <Text className="text-slate-300 font-medium mb-2">Cash Amount</Text>
                      <View
                        className={`flex-row items-center rounded-2xl px-4 ${
                          isOverpaid && parseFloat(cashAmount || "0") > 0
                            ? "bg-red-500/10 border-2 border-red-400/50"
                            : "bg-white/10 border-2 border-white/20"
                        }`}
                      >
                        <Text className="text-slate-400 text-lg font-medium">{currency === "USD" ? "$" : "₵"}</Text>
                        <TextInput
                          value={cashAmount}
                          onChangeText={(val) => {
                            if (val === "" || parseFloat(val) >= 0) {
                              setCashAmount(val);
                            }
                          }}
                          placeholder="0.00"
                          keyboardType="decimal-pad"
                          className="flex-1 py-3.5 px-2 text-white text-lg font-semibold"
                          placeholderTextColor="#64748b"
                          autoFocus
                        />
                      </View>
                    </View>

                    {/* Mobile Money Input */}
                    <View className="mb-4">
                      <Text className="text-slate-300 font-medium mb-2">Mobile Money Amount</Text>
                      <View
                        className={`flex-row items-center rounded-2xl px-4 ${
                          isOverpaid && parseFloat(mobileMoneyAmount || "0") > 0
                            ? "bg-red-500/10 border-2 border-red-400/50"
                            : "bg-white/10 border-2 border-white/20"
                        }`}
                      >
                        <Text className="text-slate-400 text-lg font-medium">{currency === "USD" ? "$" : "₵"}</Text>
                        <TextInput
                          value={mobileMoneyAmount}
                          onChangeText={(val) => {
                            if (val === "" || parseFloat(val) >= 0) {
                              setMobileMoneyAmount(val);
                            }
                          }}
                          placeholder="0.00"
                          keyboardType="decimal-pad"
                          className="flex-1 py-3.5 px-2 text-white text-lg font-semibold"
                          placeholderTextColor="#64748b"
                        />
                      </View>
                    </View>

                    {/* Payment Summary */}
                    <View
                      className={`p-4 rounded-2xl border mb-4 ${
                        isOverpaid
                          ? "bg-red-500/10 border-red-400/30"
                          : isFullyPaid
                          ? "bg-green-500/10 border-green-400/30"
                          : "bg-blue-500/10 border-blue-400/30"
                      }`}
                    >
                      <View className="mb-2">
                        <View className="flex-row justify-between mb-2">
                          <Text className="text-slate-300 text-sm">Cash:</Text>
                          <Text className="text-white font-semibold">
                            {formatCurrency(parseFloat(cashAmount) || 0, currency)}
                          </Text>
                        </View>
                        <View className="flex-row justify-between mb-2">
                          <Text className="text-slate-300 text-sm">Mobile Money:</Text>
                          <Text className="text-white font-semibold">
                            {formatCurrency(parseFloat(mobileMoneyAmount) || 0, currency)}
                          </Text>
                        </View>
                        <View className="h-px bg-slate-600 my-2" />
                        <View className="flex-row justify-between mb-2">
                          <Text className="text-white font-semibold">Total Paid:</Text>
                          <Text
                            className={`font-bold text-lg ${
                              isOverpaid ? "text-red-400" : isFullyPaid ? "text-green-400" : "text-blue-400"
                            }`}
                          >
                            {formatCurrency(totalPaid, currency)}
                          </Text>
                        </View>
                        {!isFullyPaid && (
                          <View className="flex-row justify-between">
                            <Text className="text-slate-300 text-sm">Remaining:</Text>
                            <Text className="text-orange-400 font-semibold">
                              {formatCurrency(remaining, currency)}
                            </Text>
                          </View>
                        )}
                        {isOverpaid && (
                          <View className="mt-2 flex-row items-center">
                            <Ionicons name="alert-circle" size={14} color="#f87171" />
                            <Text className="text-red-400 text-xs font-semibold ml-1">
                              Overpayment: {formatCurrency(totalPaid - getCartTotal(), currency)} - Please adjust amount
                            </Text>
                          </View>
                        )}
                        {isFullyPaid && !isOverpaid && (
                          <View className="mt-2 flex-row items-center">
                            <Ionicons name="checkmark-circle" size={14} color="#4ade80" />
                            <Text className="text-green-400 text-xs font-semibold ml-1">
                              Payment Complete
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {/* Action Buttons */}
                    <View className="flex-row gap-3 pt-2">
                      <Pressable
                        onPress={() => {
                          setShowPaymentModal(false);
                          setCashAmount("");
                          setMobileMoneyAmount("");
                        }}
                        className="flex-1 py-4 bg-white/10 border border-white/30 rounded-2xl items-center active:opacity-80"
                      >
                        <Text className="text-white font-semibold">Cancel</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          Keyboard.dismiss();
                          setTimeout(() => {
                            if (!hasPayment) {
                              setShowPaymentModal(false);
                              setTimeout(() => setShowPaymentConfirmation(true), 100);
                            } else {
                              completeSale(isOverpaid);
                            }
                          }, 100);
                        }}
                        className="flex-1 rounded-2xl overflow-hidden active:opacity-90"
                      >
                        <LinearGradient
                          colors={
                            isOverpaid
                              ? ["#f59e0b", "#ea580c"]
                              : !hasPayment
                              ? ["#f97316", "#dc2626"]
                              : ["#3b82f6", "#8b5cf6"]
                          }
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={{ paddingVertical: 16, alignItems: "center", borderRadius: 16 }}
                        >
                          <Text className="text-white text-base font-bold">
                            {isOverpaid ? "Override & Process" : !hasPayment ? "Complete Without Payment" : "Process Payment"}
                          </Text>
                        </LinearGradient>
                      </Pressable>
                    </View>
                  </>
                );
              })()}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Unpaid Payment Modal - Glass Theme */}
      <Modal
        visible={showUnpaidPaymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUnpaidPaymentModal(false)}
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-slate-800 rounded-t-3xl p-6 max-h-[85%]">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-white">Complete Payment</Text>
              <Pressable
                onPress={() => setShowUnpaidPaymentModal(false)}
                className="w-8 h-8 bg-slate-700 rounded-full items-center justify-center"
              >
                <Ionicons name="close" size={20} color="#94a3b8" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              {selectedUnpaidSale && (
                <>
                  {/* Order Details with Status Indicator */}
                  <View className="bg-slate-700/50 rounded-2xl p-4 mb-4">
                    <View className="flex-row items-center justify-between mb-3">
                      <Text className="text-slate-300 font-semibold">Order Summary</Text>
                      {/* Status Indicator Badge */}
                      {(() => {
                        const totalAmount = selectedUnpaidSale.totalAmount || selectedUnpaidSale.price;
                        const previousPaid = selectedUnpaidSale.amountPaid || 0;
                        const newPayments = getTotalUnpaidPaid();
                        const totalPaid = previousPaid + newPayments;
                        const isOverpaid = totalPaid > totalAmount;
                        const isComplete = totalPaid === totalAmount;
                        const isPartial = totalPaid > 0 && totalPaid < totalAmount;

                        return (
                          <View
                            className={`px-3 py-1 rounded-full ${
                              isOverpaid
                                ? "bg-red-500/20"
                                : isComplete
                                ? "bg-green-500/20"
                                : isPartial
                                ? "bg-blue-500/20"
                                : "bg-slate-600/50"
                            }`}
                          >
                            <Text
                              className={`text-xs font-bold ${
                                isOverpaid
                                  ? "text-red-400"
                                  : isComplete
                                  ? "text-green-400"
                                  : isPartial
                                  ? "text-blue-400"
                                  : "text-slate-400"
                              }`}
                            >
                              {isOverpaid
                                ? "OVERPAID"
                                : isComplete
                                ? "COMPLETE"
                                : isPartial
                                ? "PARTIAL"
                                : "UNPAID"}
                            </Text>
                          </View>
                        );
                      })()}
                    </View>

                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-slate-400">Customer:</Text>
                      <Text className="text-white font-semibold">
                        {selectedUnpaidSale.buyerName}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-slate-400">Date:</Text>
                      <Text className="text-white font-semibold">
                        {selectedUnpaidSale.saleDate}
                      </Text>
                    </View>
                    <View className="border-t border-slate-600 mt-3 pt-3">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-slate-400">Total Amount:</Text>
                        <Text className="text-white font-bold text-xl">
                          {formatCurrency(selectedUnpaidSale.totalAmount || selectedUnpaidSale.price, currency)}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-slate-400">Previously Paid:</Text>
                        <Text className="text-emerald-400 font-semibold">
                          {formatCurrency(selectedUnpaidSale.amountPaid || 0, currency)}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-slate-400">New Payments:</Text>
                        <Text className="text-blue-400 font-semibold">
                          {formatCurrency(getTotalUnpaidPaid(), currency)}
                        </Text>
                      </View>
                      <View className="border-t border-slate-600 mt-2 pt-2">
                        {(() => {
                          const totalAmount = selectedUnpaidSale.totalAmount || selectedUnpaidSale.price;
                          const previousPaid = selectedUnpaidSale.amountPaid || 0;
                          const newPayments = getTotalUnpaidPaid();
                          const totalPaid = previousPaid + newPayments;
                          const remaining = totalAmount - totalPaid;

                          if (totalPaid > totalAmount) {
                            return (
                              <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center gap-1">
                                  <Ionicons name="alert-circle" size={16} color="#f87171" />
                                  <Text className="text-red-400 font-bold">Overpayment:</Text>
                                </View>
                                <Text className="text-red-400 font-bold text-xl">
                                  +{formatCurrency(totalPaid - totalAmount, currency)}
                                </Text>
                              </View>
                            );
                          } else {
                            return (
                              <View className="flex-row items-center justify-between">
                                <Text className="text-white font-bold">Remaining Due:</Text>
                                <Text
                                  className={`font-bold text-xl ${
                                    remaining === 0 ? "text-green-400" : "text-red-400"
                                  }`}
                                >
                                  {formatCurrency(Math.max(0, remaining), currency)}
                                </Text>
                              </View>
                            );
                          }
                        })()}
                      </View>
                    </View>
                  </View>

                  {/* Add Payment Section */}
                  {(() => {
                    const totalAmount = selectedUnpaidSale.totalAmount || selectedUnpaidSale.price;
                    const previousPaid = selectedUnpaidSale.amountPaid || 0;
                    const newPayments = getTotalUnpaidPaid();
                    const totalPaid = previousPaid + newPayments;
                    const isOverpaid = totalPaid > totalAmount;
                    const isFullyPaid = totalPaid >= totalAmount;
                    const hasPayment = newPayments > 0;

                    return (
                      <>
                        {/* Cash Input */}
                        <View className="mb-4">
                          <Text className="text-slate-300 font-medium mb-2">Cash Amount</Text>
                          <View
                            className={`flex-row items-center rounded-2xl px-4 ${
                              isOverpaid && parseFloat(unpaidCashAmount || "0") > 0
                                ? "bg-red-500/10 border-2 border-red-400/50"
                                : "bg-white/10 border-2 border-white/20"
                            }`}
                          >
                            <Text className="text-slate-400 text-lg font-medium">{currency === "USD" ? "$" : "₵"}</Text>
                            <TextInput
                              value={unpaidCashAmount}
                              onChangeText={(val) => {
                                if (val === "" || parseFloat(val) >= 0) {
                                  setUnpaidCashAmount(val);
                                }
                              }}
                              placeholder="0.00"
                              keyboardType="decimal-pad"
                              className="flex-1 py-3.5 px-2 text-white text-lg font-semibold"
                              placeholderTextColor="#64748b"
                            />
                          </View>
                        </View>

                        {/* Mobile Money Input */}
                        <View className="mb-4">
                          <Text className="text-slate-300 font-medium mb-2">Mobile Money Amount</Text>
                          <View
                            className={`flex-row items-center rounded-2xl px-4 ${
                              isOverpaid && parseFloat(unpaidMobileMoneyAmount || "0") > 0
                                ? "bg-red-500/10 border-2 border-red-400/50"
                                : "bg-white/10 border-2 border-white/20"
                            }`}
                          >
                            <Text className="text-slate-400 text-lg font-medium">{currency === "USD" ? "$" : "₵"}</Text>
                            <TextInput
                              value={unpaidMobileMoneyAmount}
                              onChangeText={(val) => {
                                if (val === "" || parseFloat(val) >= 0) {
                                  setUnpaidMobileMoneyAmount(val);
                                }
                              }}
                              placeholder="0.00"
                              keyboardType="decimal-pad"
                              className="flex-1 py-3.5 px-2 text-white text-lg font-semibold"
                              placeholderTextColor="#64748b"
                            />
                          </View>
                        </View>

                        {/* Payment Summary */}
                        <View
                          className={`p-4 rounded-2xl border mb-4 ${
                            isOverpaid
                              ? "bg-red-500/10 border-red-400/30"
                              : isFullyPaid
                              ? "bg-green-500/10 border-green-400/30"
                              : "bg-blue-500/10 border-blue-400/30"
                          }`}
                        >
                          <View className="mb-2">
                            <View className="flex-row justify-between mb-2">
                              <Text className="text-slate-300 text-sm">Cash:</Text>
                              <Text className="text-white font-semibold">
                                {formatCurrency(parseFloat(unpaidCashAmount) || 0, currency)}
                              </Text>
                            </View>
                            <View className="flex-row justify-between mb-2">
                              <Text className="text-slate-300 text-sm">Mobile Money:</Text>
                              <Text className="text-white font-semibold">
                                {formatCurrency(parseFloat(unpaidMobileMoneyAmount) || 0, currency)}
                              </Text>
                            </View>
                            <View className="h-px bg-slate-600 my-2" />
                            <View className="flex-row justify-between mb-2">
                              <Text className="text-white font-semibold">New Payments:</Text>
                              <Text
                                className={`font-bold text-lg ${
                                  isOverpaid ? "text-red-400" : hasPayment ? "text-blue-400" : "text-slate-400"
                                }`}
                              >
                                {formatCurrency(newPayments, currency)}
                              </Text>
                            </View>
                            {isOverpaid && (
                              <View className="mt-2 flex-row items-center">
                                <Ionicons name="alert-circle" size={14} color="#f87171" />
                                <Text className="text-red-400 text-xs font-semibold ml-1">
                                  Overpayment: {formatCurrency(totalPaid - totalAmount, currency)} - Please adjust amount
                                </Text>
                              </View>
                            )}
                            {isFullyPaid && !isOverpaid && (
                              <View className="mt-2 flex-row items-center">
                                <Ionicons name="checkmark-circle" size={14} color="#4ade80" />
                                <Text className="text-green-400 text-xs font-semibold ml-1">
                                  Payment Complete
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>

                        {/* Action Buttons */}
                        <View className="flex-row gap-3 pt-2">
                          <Pressable
                            onPress={() => {
                              setShowUnpaidPaymentModal(false);
                              setUnpaidCashAmount("");
                              setUnpaidMobileMoneyAmount("");
                            }}
                            className="flex-1 py-4 bg-white/10 border border-white/30 rounded-2xl items-center active:opacity-80"
                          >
                            <Text className="text-white font-semibold">Cancel</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => {
                              Keyboard.dismiss();
                              setTimeout(() => {
                                completeUnpaidSalePayment(isOverpaid);
                              }, 100);
                            }}
                            className="flex-1 rounded-2xl overflow-hidden active:opacity-90"
                          >
                            <LinearGradient
                              colors={
                                isOverpaid
                                  ? ["#f59e0b", "#ea580c"]
                                  : !hasPayment
                                  ? ["#f97316", "#dc2626"]
                                  : ["#3b82f6", "#8b5cf6"]
                              }
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={{ paddingVertical: 16, alignItems: "center", borderRadius: 16 }}
                            >
                              <Text className="text-white text-base font-bold">
                                {isOverpaid ? "Override & Process" : "Update Payment"}
                              </Text>
                            </LinearGradient>
                          </Pressable>
                        </View>
                      </>
                    );
                  })()}
                </>
              )}
            </ScrollView>
          </View>
        </View>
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
            {/* X Close Button */}
            <Pressable
              onPress={() => {
                setShowSuccessModal(false);
                setCompletedSale(null);
              }}
              className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full items-center justify-center z-10"
            >
              <Ionicons name="close" size={20} color="#6b7280" />
            </Pressable>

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

      {/* Message Modal (Error/Success) */}
      <Modal
        visible={showError}
        transparent
        animationType="fade"
        onRequestClose={() => setShowError(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className={`w-14 h-14 rounded-full items-center justify-center self-center mb-4 ${
              messageType === "success" ? "bg-green-100" : "bg-blue-100"
            }`}>
              <Ionicons
                name={messageType === "success" ? "checkmark-circle" : "information-circle"}
                size={28}
                color={messageType === "success" ? "#16a34a" : "#2563eb"}
              />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              {messageType === "success" ? "Success" : "Notice"}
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

      {/* Customer Prompt Modal */}
      <Modal
        visible={showCustomerPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCustomerPrompt(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center self-center mb-4">
              <Ionicons name="person-add" size={28} color="#2563eb" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              Add Customer?
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              Would you like to add customer details for this sale, or continue without customer information?
            </Text>
            <View className="gap-3">
              <Pressable
                onPress={() => {
                  setShowCustomerPrompt(false);
                  setShowBuyerPicker(true);
                }}
                className="bg-blue-600 rounded-xl py-3.5 items-center active:opacity-80 flex-row justify-center"
              >
                <Ionicons name="person-add" size={20} color="white" />
                <Text className="text-white font-bold text-base ml-2">Add Customer</Text>
              </Pressable>
              <Pressable
                onPress={proceedWithUnspecifiedCustomer}
                className="bg-gray-200 rounded-xl py-3.5 items-center active:opacity-80"
              >
                <Text className="text-gray-700 font-bold text-base">Skip - Use Unspecified</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowCustomerPrompt(false)}
                className="py-2 items-center"
              >
                <Text className="text-gray-500 text-sm">Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
