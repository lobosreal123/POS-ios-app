import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { usePOSStore } from "../state/posStore";
import { RootStackParamList } from "../navigation/RootNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CashierLoginScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false);

  const verifyCashier = usePOSStore((s) => s.verifyCashier);
  const setCurrentCashier = usePOSStore((s) => s.setCurrentCashier);
  const currentCashier = usePOSStore((s) => s.currentCashier);

  // If cashier is already logged in, go directly to POS
  useEffect(() => {
    if (currentCashier) {
      navigation.navigate("CashierPOS");
    }
  }, [currentCashier, navigation]);

  const showErrorModal = (message: string) => {
    setErrorMessage(message);
    setShowError(true);
  };

  const handleLogin = async () => {
    if (!username.trim()) {
      showErrorModal("Please enter username");
      return;
    }
    if (!password.trim()) {
      showErrorModal("Please enter password");
      return;
    }

    const cashier = await verifyCashier(username.trim(), password.trim());

    if (cashier) {
      setCurrentCashier(cashier);
      setUsername("");
      setPassword("");
      navigation.navigate("CashierPOS");
    } else {
      showErrorModal("Invalid username or password, or account is inactive");
    }
  };

  return (
    <View className="flex-1 bg-gray-50 justify-center px-5">
      <View className="bg-white rounded-2xl p-6 shadow-sm">
        <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center self-center mb-4">
          <Ionicons name="person" size={32} color="#2563eb" />
        </View>
        <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
          Cashier Login
        </Text>
        <Text className="text-gray-500 text-center mb-6">
          Enter your credentials to access POS
        </Text>

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
          autoCapitalize="none"
          className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-3"
          placeholderTextColor="#9ca3af"
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-4"
          placeholderTextColor="#9ca3af"
          onSubmitEditing={handleLogin}
        />

        <Pressable
          onPress={handleLogin}
          className="bg-blue-600 rounded-xl py-3.5 items-center active:opacity-80 mb-3"
        >
          <Text className="text-white font-bold text-lg">Login</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.goBack()}
          className="py-2 items-center"
        >
          <Text className="text-gray-500 font-medium">Cancel</Text>
        </Pressable>
      </View>

      {/* Error Modal */}
      <Modal
        visible={showError}
        transparent
        animationType="fade"
        onRequestClose={() => setShowError(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <View className="w-14 h-14 bg-red-100 rounded-full items-center justify-center self-center mb-4">
              <Ionicons name="alert-circle" size={28} color="#dc2626" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center mb-2">
              Login Failed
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
