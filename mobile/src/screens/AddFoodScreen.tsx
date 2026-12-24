import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { theme } from "../theme";
import { getSelectedDate } from "../dateStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function AddFoodScreen({ token }: { token: string }) {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<any[]>([]);
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [grams, setGrams] = useState("");
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("lunch");

  const [newName, setNewName] = useState("");
  const [newCalories, setNewCalories] = useState("");
  const [newProtein, setNewProtein] = useState("");
  const [newCarbs, setNewCarbs] = useState("");
  const [newFat, setNewFat] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    const delay = setTimeout(() => {
      fetch(`${API_URL}/foods${query ? `?q=${encodeURIComponent(query)}` : ""}`)
        .then((res) => res.json())
        .then((data) => setFoods(data.foods || []))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(delay);
  }, [query]);

  const handleCreateFood = async () => {
    if (!newName || !newCalories) {
      Alert.alert("Error", "Nombre y calorías son obligatorios");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/foods`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          caloriesPer100g: parseFloat(newCalories),
          proteinPer100g: parseFloat(newProtein) || 0,
          carbsPer100g: parseFloat(newCarbs) || 0,
          fatPer100g: parseFloat(newFat) || 0,
          source: "manual",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al crear alimento");
      Alert.alert("Listo", "Alimento creado");
      setNewName(""); setNewCalories(""); setNewProtein(""); setNewCarbs(""); setNewFat("");
      setShowCreate(false);
      setFoods([data.food, ...foods]);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  const handleAddEntry = async () => {
    if (!selectedFood || !grams) {
      Alert.alert("Error", "Selecciona un alimento y pon los gramos");
      return;
    }
    try {
      const selected = getSelectedDate();
      const res = await fetch(`${API_URL}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          foodId: selectedFood.id,
          grams: parseFloat(grams),
          mealType,
          ...(selected ? { consumedAt: `${selected}T12:00:00.000Z` } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al registrar");
      Alert.alert("Listo", "Comida registrada");
      setSelectedFood(null);
      setGrams("");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.header}>Agregar comida</Text>

      <TextInput
        style={styles.input}
        placeholder="Buscar alimento..."
        placeholderTextColor={theme.colors.textMuted}
        value={query}
        onChangeText={setQuery}
      />

      {foods.map((food) => (
        <TouchableOpacity
          key={food.id}
          style={[styles.foodItem, selectedFood?.id === food.id && styles.foodItemActive]}
          onPress={() => setSelectedFood(food)}
        >
          <Text style={styles.foodName}>{food.name}</Text>
          <Text style={styles.foodDetail}>{Math.round(food.caloriesPer100g)} kcal / 100 g</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.secondaryButton} onPress={() => setShowCreate(!showCreate)}>
        <Text style={styles.secondaryButtonText}>{showCreate ? "Cancelar" : "+ Crear alimento nuevo"}</Text>
      </TouchableOpacity>

      {showCreate && (
        <View style={styles.createBox}>
          <TextInput style={styles.input} placeholder="Nombre" placeholderTextColor={theme.colors.textMuted} value={newName} onChangeText={setNewName} />
          <TextInput style={styles.input} placeholder="Calorías por 100 g" placeholderTextColor={theme.colors.textMuted} value={newCalories} onChangeText={setNewCalories} keyboardType="numeric" />
          <View style={styles.row}>
            <TextInput style={[styles.input, styles.half]} placeholder="Proteína g" placeholderTextColor={theme.colors.textMuted} value={newProtein} onChangeText={setNewProtein} keyboardType="numeric" />
            <TextInput style={[styles.input, styles.half]} placeholder="Carbos g" placeholderTextColor={theme.colors.textMuted} value={newCarbs} onChangeText={setNewCarbs} keyboardType="numeric" />
          </View>
          <TextInput style={styles.input} placeholder="Grasa g" placeholderTextColor={theme.colors.textMuted} value={newFat} onChangeText={setNewFat} keyboardType="numeric" />
          <TouchableOpacity style={styles.button} onPress={handleCreateFood}>
            <Text style={styles.buttonText}>Guardar alimento</Text>
          </TouchableOpacity>
        </View>
      )}

      {selectedFood && (
        <View style={styles.selectedBox}>
          <Text style={styles.selectedTitle}>{selectedFood.name}</Text>
          <TextInput
            style={styles.input}
            placeholder="Gramos"
            placeholderTextColor={theme.colors.textMuted}
            value={grams}
            onChangeText={setGrams}
            keyboardType="numeric"
          />
          <View style={styles.row}>
            {(["breakfast", "lunch", "dinner", "snack"] as const).map((m) => (
              <TouchableOpacity key={m} style={[styles.option, mealType === m && styles.optionActive]} onPress={() => setMealType(m)}>
                <Text style={[styles.optionText, mealType === m && styles.optionTextActive]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.button} onPress={handleAddEntry}>
            <Text style={styles.buttonText}>Registrar</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { fontSize: 28, fontWeight: "bold", color: theme.colors.text, marginBottom: 16 },
  input: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    borderRadius: theme.radius.md,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
    color: theme.colors.text,
  },
  row: { flexDirection: "row", gap: 8 },
  half: { flex: 1 },
  foodItem: {
    backgroundColor: theme.colors.card,
    padding: 14,
    borderRadius: theme.radius.md,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
  },
  foodItemActive: { borderColor: theme.colors.gold },
  foodName: { color: theme.colors.text, fontSize: 16, fontWeight: "600" },
  foodDetail: { color: theme.colors.textMuted, fontSize: 13, marginTop: 2 },
  secondaryButton: { padding: 14, alignItems: "center", marginVertical: 8 },
  secondaryButtonText: { color: theme.colors.gold, fontSize: 15, fontWeight: "600" },
  createBox: {
    backgroundColor: theme.colors.card,
    padding: 16,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    marginBottom: 16,
  },
  selectedBox: {
    backgroundColor: theme.colors.card,
    padding: 16,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    marginTop: 16,
  },
  selectedTitle: { color: theme.colors.text, fontSize: 18, fontWeight: "700", marginBottom: 12 },
  option: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.cardBorder, backgroundColor: theme.colors.overlay },
  optionActive: { backgroundColor: theme.colors.gold, borderColor: theme.colors.gold },
  optionText: { fontSize: 12, color: theme.colors.textMuted },
  optionTextActive: { color: "#000", fontWeight: "700" },
  button: { backgroundColor: theme.colors.gold, padding: 14, borderRadius: theme.radius.md, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#000", fontSize: 15, fontWeight: "700" },
});
