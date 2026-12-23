import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image, ScrollView, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { estimateFromPhoto, createFood, createEntry } from "../api";

export default function PhotoScreen({ token, onAdded }: { token: string; onAdded?: () => void }) {
  const [image, setImage] = useState<{ uri: string; base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [estimate, setEstimate] = useState<any>(null);

  const pickImage = async (fromCamera: boolean) => {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara/galería");
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.6 });

    if (result.canceled || !result.assets?.[0]?.base64) return;
    const asset = result.assets[0];
    setImage({
      uri: asset.uri,
      base64: asset.base64!,
      mimeType: asset.mimeType || "image/jpeg",
    });
    setEstimate(null);
  };

  const handleEstimate = async () => {
    if (!image) {
      Alert.alert("Error", "Primero toma o elige una foto");
      return;
    }
    setLoading(true);
    try {
      const data = await estimateFromPhoto(token, image.base64, image.mimeType);
      setEstimate(data.estimate);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!estimate) return;
    try {
      // Crear alimento con valores por 100g derivados de la porción estimada
      const grams = estimate.estimatedGrams || 100;
      const food = await createFood(token, {
        name: estimate.name,
        caloriesPer100g: (estimate.calories / grams) * 100,
        proteinPer100g: (estimate.protein / grams) * 100,
        carbsPer100g: (estimate.carbs / grams) * 100,
        fatPer100g: (estimate.fat / grams) * 100,
      });
      await createEntry(token, {
        foodId: food.food.id,
        grams,
        mealType: "lunch",
      });
      Alert.alert("Éxito", "Comida registrada en el diario");
      setEstimate(null);
      setImage(null);
      onAdded?.();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.header}>Foto del plato</Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.button} onPress={() => pickImage(true)}>
          <Text style={styles.buttonText}>Tomar foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: "#64748b" }]} onPress={() => pickImage(false)}>
          <Text style={styles.buttonText}>Elegir de galería</Text>
        </TouchableOpacity>
      </View>

      {image && <Image source={{ uri: image.uri }} style={styles.preview} />}

      {image && (
        <TouchableOpacity style={styles.button} onPress={handleEstimate} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Analizando..." : "Estimar con Gemini"}</Text>
        </TouchableOpacity>
      )}

      {loading && <ActivityIndicator size="large" style={{ marginTop: 16 }} />}

      {estimate && (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>{estimate.name}</Text>
          <Text style={styles.resultText}>Porción: {estimate.estimatedGrams} g</Text>
          <Text style={styles.resultText}>Calorías: {Math.round(estimate.calories)}</Text>
          <Text style={styles.resultText}>Proteína: {Math.round(estimate.protein)} g</Text>
          <Text style={styles.resultText}>Carbos: {Math.round(estimate.carbs)} g</Text>
          <Text style={styles.resultText}>Grasa: {Math.round(estimate.fat)} g</Text>
          <Text style={styles.resultNotes}>{estimate.notes}</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: "#16a34a" }]} onPress={handleSave}>
            <Text style={styles.buttonText}>Guardar en el diario</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  row: { flexDirection: "row", gap: 8, marginBottom: 16 },
  button: { flex: 1, backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  preview: { width: "100%", height: 220, borderRadius: 8, marginTop: 8 },
  result: { marginTop: 16, padding: 16, backgroundColor: "#f1f5f9", borderRadius: 8 },
  resultTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  resultText: { fontSize: 15, marginBottom: 4 },
  resultNotes: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 12 },
});
