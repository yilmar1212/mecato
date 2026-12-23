import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { calculatePlan } from "../api";

export default function PlanScreen({ token }: { token: string }) {
  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [activityLevel, setActivityLevel] = useState<"sedentary" | "light" | "moderate" | "active" | "very_active">("moderate");
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain");
  const [result, setResult] = useState<any>(null);

  const handleCalculate = async () => {
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm);
    const a = parseInt(age, 10);
    if (!w || !h || !a) {
      Alert.alert("Error", "Completa peso, altura y edad");
      return;
    }
    try {
      const data = await calculatePlan(token, { weightKg: w, heightCm: h, age: a, sex, activityLevel, goal });
      setResult(data);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.header}>Plan según objetivo</Text>
      <TextInput style={styles.input} placeholder="Peso (kg)" value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Altura (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Edad" value={age} onChangeText={setAge} keyboardType="numeric" />

      <Text style={styles.label}>Sexo</Text>
      <View style={styles.row}>
        {(["male", "female"] as const).map((s) => (
          <TouchableOpacity key={s} style={[styles.option, sex === s && styles.optionActive]} onPress={() => setSex(s)}>
            <Text style={[styles.optionText, sex === s && styles.optionTextActive]}>{s === "male" ? "Hombre" : "Mujer"}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Actividad</Text>
      <View style={styles.row}>
        {(["sedentary", "light", "moderate", "active", "very_active"] as const).map((l) => (
          <TouchableOpacity key={l} style={[styles.option, activityLevel === l && styles.optionActive]} onPress={() => setActivityLevel(l)}>
            <Text style={[styles.optionText, activityLevel === l && styles.optionTextActive]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Meta</Text>
      <View style={styles.row}>
        {(["lose", "maintain", "gain"] as const).map((g) => (
          <TouchableOpacity key={g} style={[styles.option, goal === g && styles.optionActive]} onPress={() => setGoal(g)}>
            <Text style={[styles.optionText, goal === g && styles.optionTextActive]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleCalculate}>
        <Text style={styles.buttonText}>Calcular</Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.result}>
          <Text style={styles.resultText}>BMR: {result.bmr} kcal</Text>
          <Text style={styles.resultText}>TDEE: {result.tdee} kcal</Text>
          <Text style={[styles.resultText, { fontWeight: "bold" }]}>Meta: {result.targetCalories} kcal</Text>
          <Text style={styles.resultText}>Proteína: {result.macros.proteinG} g</Text>
          <Text style={styles.resultText}>Carbos: {result.macros.carbsG} g</Text>
          <Text style={styles.resultText}>Grasa: {result.macros.fatG} g</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 14, marginBottom: 12, fontSize: 16 },
  label: { fontSize: 14, fontWeight: "600", marginTop: 8, marginBottom: 4 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  option: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: "#ddd" },
  optionActive: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  optionText: { fontSize: 13, color: "#333" },
  optionTextActive: { color: "#fff" },
  button: { backgroundColor: "#2563eb", padding: 16, borderRadius: 8, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  result: { marginTop: 24, padding: 16, backgroundColor: "#f1f5f9", borderRadius: 8 },
  resultText: { fontSize: 16, marginBottom: 4 },
});
