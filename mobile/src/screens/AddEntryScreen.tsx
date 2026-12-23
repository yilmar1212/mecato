import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { searchFoods, createEntry, createFood } from "../api";

type Food = {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
};

export default function AddEntryScreen({ token, onAdded }: { token: string; onAdded: () => void }) {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [grams, setGrams] = useState("");
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("lunch");
  const [loading, setLoading] = useState(false);

  // Campos para crear alimento nuevo
  const [newName, setNewName] = useState("");
  const [newCalories, setNewCalories] = useState("");
  const [newProtein, setNewProtein] = useState("");
  const [newCarbs, setNewCarbs] = useState("");
  const [newFat, setNewFat] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await searchFoods(token, query);
      setFoods(data.foods);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!selectedFood) {
      Alert.alert("Error", "Selecciona un alimento primero");
      return;
    }
    const g = parseFloat(grams);
    if (!g || g <= 0) {
      Alert.alert("Error", "Ingresa una cantidad válida en gramos");
      return;
    }
    try {
      await createEntry(token, { foodId: selectedFood.id, grams: g, mealType });
      Alert.alert("Éxito", `Registrado: ${selectedFood.name} (${g} g)`);
      setSelectedFood(null);
      setGrams("");
      onAdded();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  const handleCreateFood = async () => {
    const c = parseFloat(newCalories);
    if (!newName.trim() || !c) {
      Alert.alert("Error", "Ingresa al menos nombre y calorías por 100g");
      return;
    }
    try {
      await createFood(token, {
        name: newName.trim(),
        caloriesPer100g: c,
        proteinPer100g: parseFloat(newProtein) || 0,
        carbsPer100g: parseFloat(newCarbs) || 0,
        fatPer100g: parseFloat(newFat) || 0,
      });
      Alert.alert("Éxito", "Alimento creado");
      setNewName("");
      setNewCalories("");
      setNewProtein("");
      setNewCarbs("");
      setNewFat("");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.section}>Buscar alimento</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          placeholder="Ej: arroz"
          value={query}
          onChangeText={setQuery}
        />
        <TouchableOpacity style={styles.smallButton} onPress={handleSearch} disabled={loading}>
          <Text style={styles.smallButtonText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {foods.map((f) => (
        <TouchableOpacity
          key={f.id}
          style={[styles.foodItem, selectedFood?.id === f.id && styles.foodItemSelected]}
          onPress={() => setSelectedFood(f)}
        >
          <Text style={styles.foodName}>{f.name}</Text>
          <Text style={styles.foodDetail}>
            {f.caloriesPer100g} kcal / 100g · P:{f.proteinPer100g} C:{f.carbsPer100g} G:{f.fatPer100g}
          </Text>
        </TouchableOpacity>
      ))}

      {selectedFood && (
        <>
          <Text style={styles.section}>Registrar: {selectedFood.name}</Text>
          <TextInput
            style={styles.input}
            placeholder="Cantidad en gramos"
            value={grams}
            onChangeText={setGrams}
            keyboardType="numeric"
          />
          <Text style={styles.label}>Comida</Text>
          <View style={styles.row}>
            {(["breakfast", "lunch", "dinner", "snack"] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.option, mealType === m && styles.optionActive]}
                onPress={() => setMealType(m)}
              >
                <Text style={[styles.optionText, mealType === m && styles.optionTextActive]}>
                  {m === "breakfast" ? "Desayuno" : m === "lunch" ? "Almuerzo" : m === "dinner" ? "Cena" : "Snack"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.button} onPress={handleAdd}>
            <Text style={styles.buttonText}>Registrar comida</Text>
          </TouchableOpacity>
        </>
      )}

      <Text style={styles.section}>Crear alimento nuevo</Text>
      <TextInput style={styles.input} placeholder="Nombre" value={newName} onChangeText={setNewName} />
      <TextInput style={styles.input} placeholder="Calorías por 100g" value={newCalories} onChangeText={setNewCalories} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Proteína por 100g (opcional)" value={newProtein} onChangeText={setNewProtein} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Carbos por 100g (opcional)" value={newCarbs} onChangeText={setNewCarbs} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Grasa por 100g (opcional)" value={newFat} onChangeText={setNewFat} keyboardType="numeric" />
      <TouchableOpacity style={[styles.button, { backgroundColor: "#16a34a" }]} onPress={handleCreateFood}>
        <Text style={styles.buttonText}>Crear alimento</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  section: { fontSize: 18, fontWeight: "bold", marginTop: 16, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 4 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, marginBottom: 8, fontSize: 16 },
  smallButton: { backgroundColor: "#2563eb", padding: 12, borderRadius: 8 },
  smallButtonText: { color: "#fff", fontWeight: "600" },
  foodItem: { padding: 12, borderWidth: 1, borderColor: "#eee", borderRadius: 8, marginBottom: 6 },
  foodItemSelected: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  foodName: { fontSize: 16, fontWeight: "600" },
  foodDetail: { fontSize: 12, color: "#666" },
  option: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#ddd", marginRight: 6 },
  optionActive: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  optionText: { fontSize: 12, color: "#333" },
  optionTextActive: { color: "#fff" },
  button: { backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 8, marginBottom: 16 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
