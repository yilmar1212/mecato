import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { theme } from "../theme";
import { deleteAccount } from "../api";

export default function AccountScreen({
  token,
  user,
  onLogout,
}: {
  token: string;
  user: { email: string; name: string | null } | null;
  onLogout: () => void;
}) {
  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "¿Quieres cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sí, salir", style: "destructive", onPress: onLogout },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      "Borrar cuenta",
      "Se borrarán tu usuario y todas tus comidas registradas. Esto no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar todo",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount(token);
              Alert.alert("Cuenta eliminada", "Tus datos fueron borrados");
              onLogout();
            } catch (err: any) {
              Alert.alert("Error", err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Mi cuenta</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nombre</Text>
        <Text style={styles.value}>{user?.name || "Sin nombre"}</Text>

        <Text style={styles.label}>Correo</Text>
        <Text style={styles.value}>{user?.email || "—"}</Text>
      </View>

      <TouchableOpacity style={styles.secondaryButton} onPress={handleLogout}>
        <Text style={styles.secondaryButtonText}>Cerrar sesión</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={handleDelete}>
        <Text style={styles.dangerButtonText}>Borrar cuenta y todos mis datos</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: theme.colors.background },
  header: { fontSize: 28, fontWeight: "bold", color: theme.colors.text, marginBottom: 20 },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    padding: 16,
    marginBottom: 24,
  },
  label: { color: theme.colors.textMuted, fontSize: 12, marginTop: 8 },
  value: { color: theme.colors.text, fontSize: 16, fontWeight: "600", marginTop: 2 },
  secondaryButton: {
    backgroundColor: theme.colors.overlay,
    padding: 16,
    borderRadius: theme.radius.md,
    alignItems: "center",
    marginBottom: 12,
  },
  secondaryButtonText: { color: theme.colors.text, fontSize: 16, fontWeight: "600" },
  dangerButton: {
    backgroundColor: theme.colors.red,
    padding: 16,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  dangerButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
