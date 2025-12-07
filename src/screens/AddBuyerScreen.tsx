import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { usePOSStore } from "../state/posStore";
import { Buyer } from "../types/pos";
import { v4 as uuidv4 } from "uuid";

export default function AddBuyerScreen() {
  const navigation = useNavigation();
  const addBuyer = usePOSStore((s) => s.addBuyer);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert("Required Field", "Please enter customer name");
      return;
    }
    if (!phone.trim()) {
      Alert.alert("Required Field", "Please enter phone number");
      return;
    }

    const newBuyer: Buyer = {
      id: uuidv4(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    addBuyer(newBuyer);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="px-5 pt-5">
          <View className="bg-white rounded-2xl p-5">
            <Text className="text-gray-600 text-sm font-medium mb-2">Full Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter customer name"
              className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-5"
              placeholderTextColor="#9ca3af"
              autoFocus
            />

            <Text className="text-gray-600 text-sm font-medium mb-2">Phone Number *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
              className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-5"
              placeholderTextColor="#9ca3af"
            />

            <Text className="text-gray-600 text-sm font-medium mb-2">Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email (optional)"
              keyboardType="email-address"
              autoCapitalize="none"
              className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900 mb-5"
              placeholderTextColor="#9ca3af"
            />

            <Text className="text-gray-600 text-sm font-medium mb-2">Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter address (optional)"
              multiline
              numberOfLines={3}
              className="bg-gray-100 rounded-xl px-4 py-3.5 text-gray-900"
              placeholderTextColor="#9ca3af"
              textAlignVertical="top"
            />
          </View>

          <Pressable
            onPress={handleSubmit}
            className="bg-blue-600 rounded-2xl py-4 items-center mt-5 active:opacity-80"
          >
            <Text className="text-white text-lg font-bold">Add Customer</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
