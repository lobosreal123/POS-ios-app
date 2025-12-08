import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../screens/HomeScreen";
import NewSaleScreen from "../screens/NewSaleScreen";
import SalesScreen from "../screens/SalesScreen";
import SaleDetailScreen from "../screens/SaleDetailScreen";
import BuyersScreen from "../screens/BuyersScreen";
import BuyerDetailScreen from "../screens/BuyerDetailScreen";
import AddBuyerScreen from "../screens/AddBuyerScreen";
import AdminScreen from "../screens/AdminScreen";
import CashierLoginScreen from "../screens/CashierLoginScreen";
import CashierPOSScreen from "../screens/CashierPOSScreen";
import UnpaidOrdersScreen from "../screens/UnpaidOrdersScreen";

export type RootStackParamList = {
  MainTabs: undefined;
  NewSale: undefined;
  SaleDetail: { saleId: string };
  BuyerDetail: { buyerId: string };
  AddBuyer: undefined;
  CashierLogin: undefined;
  CashierPOS: undefined;
  UnpaidOrders: undefined;
};

export type TabParamList = {
  Home: undefined;
  Sales: undefined;
  Buyers: undefined;
  Admin: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#f3f4f6",
          paddingTop: 8,
          height: 88,
        },
        tabBarActiveTintColor: "#111827",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Sales"
        component={SalesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Buyers"
        component={BuyersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Admin"
        component={AdminScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="NewSale"
        component={NewSaleScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "New Sale",
          headerLargeTitle: false,
        }}
      />
      <Stack.Screen
        name="SaleDetail"
        component={SaleDetailScreen}
        options={{
          headerShown: true,
          headerTitle: "Sale Details",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="BuyerDetail"
        component={BuyerDetailScreen}
        options={{
          headerShown: true,
          headerTitle: "Customer Details",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="AddBuyer"
        component={AddBuyerScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Add Customer",
        }}
      />
      <Stack.Screen
        name="CashierLogin"
        component={CashierLoginScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CashierPOS"
        component={CashierPOSScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="UnpaidOrders"
        component={UnpaidOrdersScreen}
        options={{
          headerShown: true,
          headerTitle: "Unpaid Orders",
          headerBackTitle: "Back",
        }}
      />
    </Stack.Navigator>
  );
}
