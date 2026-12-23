import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginScreen from "./src/screens/LoginScreen";
import DiaryScreen from "./src/screens/DiaryScreen";
import PlanScreen from "./src/screens/PlanScreen";
import AddEntryScreen from "./src/screens/AddEntryScreen";
import PhotoScreen from "./src/screens/PhotoScreen";



const Tab = createBottomTabNavigator();

const STORAGE_KEY = "mecato.session";

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ email: string; name: string | null } | null>(null);
  const [loading, setLoading] = useState(true);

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

  const handleLogin = async (t: string, u: { email: string; name: string | null }) => {
    setToken(t);
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token: t, user: u }));
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!token) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Diario" options={{ title: user?.name || "Diario" }}>
          {() => <DiaryScreen token={token} onLogout={handleLogout} />}
        </Tab.Screen>
        <Tab.Screen name="Agregar" options={{ title: "Agregar" }}>
          {() => <AddEntryScreen token={token} onAdded={() => {}} />}
        </Tab.Screen>
        <Tab.Screen name="Plan" options={{ title: "Plan" }}>
          {() => <PlanScreen token={token} />}
        </Tab.Screen>
        <Tab.Screen name="Foto" options={{ title: "Foto" }}>
          {() => <PhotoScreen token={token} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}
