import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import LoginScreen from "./src/screens/LoginScreen";
import DiaryScreen from "./src/screens/DiaryScreen";
import PlanScreen from "./src/screens/PlanScreen";
import AddEntryScreen from "./src/screens/AddEntryScreen";


const Tab = createBottomTabNavigator();

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ email: string; name: string | null } | null>(null);

  if (!token) {
    return (
      <LoginScreen
        onLogin={(t, u) => {
          setToken(t);
          setUser(u);
        }}
      />
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Diario" options={{ title: user?.name || "Diario" }}>
          {() => <DiaryScreen token={token} />}
        </Tab.Screen>
        <Tab.Screen name="Plan" options={{ title: "Plan" }}>
          {() => <PlanScreen token={token} />}
        </Tab.Screen>
        <Tab.Screen name="Agregar" options={{ title: "Agregar" }}>
         {() => <AddEntryScreen token={token} onAdded={() => {}} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}
