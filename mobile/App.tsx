import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./src/screens/LoginScreen";
import DiaryScreen from "./src/screens/DiaryScreen";
import PlanScreen from "./src/screens/PlanScreen";

const Stack = createNativeStackNavigator();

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
      <Stack.Navigator>
        <Stack.Screen name="Diario" options={{ title: user?.name || "Diario" }}>
          {(props) => <DiaryScreen {...props} token={token} />}
        </Stack.Screen>
        <Stack.Screen name="Plan" options={{ title: "Plan" }}>
          {(props) => <PlanScreen {...props} token={token} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
