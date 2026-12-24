import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { theme } from "../theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function PhotoScreen({ token }: { token: string }) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la galería");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
    }
  };

  const analyze = async () => {
    if (!imageUri) {
      Alert.alert("Error", "Primero toma o elige una foto");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/analyze-food`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ image: imageUri }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al analizar");
      Alert.alert("Análisis", JSON.stringify(data));
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Foto del plato</Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>Tomar foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonSecondary} onPress={pickImage}>
          <Text style={styles.buttonText}>Elegir de galería</Text>
        </TouchableOpacity>
      </View>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

      <TouchableOpacity style={[styles.button, { marginTop: 16 }]} onPress={analyze} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Analizando..." : "Analizar con IA"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: theme.colors.background },
  header: { fontSize: 28, fontWeight: "bold", color: theme.colors.text, marginBottom: 16 },
  row: { flexDirection: "row", gap: 12, marginBottom: 16 },
  button: { flex: 1, backgroundColor: theme.colors.gold, padding: 16, borderRadius: theme.radius.md, alignItems: "center" },
  buttonSecondary: { flex: 1, backgroundColor: theme.colors.overlay, padding: 16, borderRadius: theme.radius.md, alignItems: "center" },
  buttonText: { color: "#000", fontSize: 15, fontWeight: "700" },
  preview: { width: "100%", height: 260, borderRadius: theme.radius.lg, marginBottom: 16, backgroundColor: theme.colors.card },
});
