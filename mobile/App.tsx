import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import DiaryScreen from "./src/screens/DiaryScreen";
import PlanScreen from "./src/screens/PlanScreen";
import AddFoodScreen from "./src/screens/AddFoodScreen";
import PhotoScreen from "./src/screens/PhotoScreen";
import AccountScreen from "./src/screens/AccountScreen";
import { theme } from "./src/theme";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const STORAGE_KEY = "mecato.session";

function MainTabs({ token, user }: { token: string; user: { email: string; name: string | null } | null }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerTitleStyle: { fontWeight: "bold" },
        tabBarActiveTintColor: theme.colors.gold,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.cardBorder,
          height: 64,
          paddingBottom: 8,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any = "ellipse-outline";
          if (route.name === "Diario") iconName = focused ? "restaurant" : "restaurant-outline";
          else if (route.name === "Agregar") iconName = focused ? "add-circle" : "add-circle-outline";
          else if (route.name === "Plan") iconName = focused ? "fitness" : "fitness-outline";
          else if (route.name === "Foto") iconName = focused ? "camera" : "camera-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Diario" options={{ title: user?.name || "Diario" }}>
        {() => <DiaryScreen token={token} />}
      </Tab.Screen>
      <Tab.Screen name="Agregar" options={{ title: "Agregar" }}>
        {() => <AddFoodScreen token={token} />}
      </Tab.Screen>
      <Tab.Screen name="Plan" options={{ title: "Plan" }}>
        {() => <PlanScreen token={token} />}
      </Tab.Screen>
      <Tab.Screen name="Foto" options={{ title: "Foto" }}>
        {() => <PhotoScreen token={token} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ email: string; name: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          setToken(parsed.token);
          setUser(parsed.user);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = async (t: string, u: { email: string; name: string | null }) => {
    setToken(t);
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token: t, user: u }));
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
    setShowRegister(false);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.gold} />
      </View>
    );
  }

  if (!token) {
    if (showRegister) {
      return <RegisterScreen onRegister={handleAuth} onGoToLogin={() => setShowRegister(false)} />;
    }
    return <LoginScreen onLogin={handleAuth} onGoToRegister={() => setShowRegister(true)} />;
  }

  return (
    <NavigationContainer
      theme={{
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.text,
          border: theme.colors.cardBorder,
          primary: theme.colors.gold,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.text,
          headerTitleStyle: { fontWeight: "bold" },
        }}
      >
        <Stack.Screen name="Main" options={{ headerShown: false }}>
          {() => <MainTabs token={token} user={user} />}
        </Stack.Screen>
        <Stack.Screen name="Cuenta" options={{ title: "Mi cuenta" }}>
          {() => <AccountScreen token={token} user={user} onLogout={handleLogout} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
