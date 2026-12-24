import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { calculatePlan, savePlan } from "../api";
import { theme } from "../theme";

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
      await savePlan(token, { weightKg: w, heightCm: h, age: a, sex, activityLevel, goal });
      Alert.alert("Listo", "Plan guardado");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.header}>Plan según objetivo</Text>
      <TextInput style={styles.input} placeholder="Peso (kg)" placeholderTextColor={theme.colors.textMuted} value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Altura (cm)" placeholderTextColor={theme.colors.textMuted} value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Edad" placeholderTextColor={theme.colors.textMuted} value={age} onChangeText={setAge} keyboardType="numeric" />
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
        <Text style={styles.buttonText}>Calcular y guardar</Text>
      </TouchableOpacity>
      {result && (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Tu meta diaria</Text>
          <Text style={styles.bigValue}>{result.targetCalories} kcal</Text>
          <Text style={styles.resultText}>BMR: {result.bmr} kcal</Text>
          <Text style={styles.resultText}>TDEE: {result.tdee} kcal</Text>
          <View style={styles.macroGrid}>
            <View style={styles.macroBox}><Text style={styles.macroLabel}>Proteína</Text><Text style={styles.macroValue}>{result.macros.proteinG} g</Text></View>
            <View style={styles.macroBox}><Text style={styles.macroLabel}>Carbos</Text><Text style={styles.macroValue}>{result.macros.carbsG} g</Text></View>
            <View style={styles.macroBox}><Text style={styles.macroLabel}>Grasa</Text><Text style={styles.macroValue}>{result.macros.fatG} g</Text></View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { fontSize: 28, fontWeight: "bold", color: theme.colors.text, marginBottom: 20 },
  input: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.cardBorder, borderRadius: theme.radius.md, padding: 14, marginBottom: 12, fontSize: 16, color: theme.colors.text },
  label: { fontSize: 14, fontWeight: "600", color: theme.colors.textMuted, marginTop: 8, marginBottom: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  option: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.cardBorder, backgroundColor: theme.colors.card },
  optionActive: { backgroundColor: theme.colors.gold, borderColor: theme.colors.gold },
  optionText: { fontSize: 13, color: theme.colors.textMuted },
  optionTextActive: { color: "#000", fontWeight: "700" },
  button: { backgroundColor: theme.colors.gold, padding: 16, borderRadius: theme.radius.md, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#000", fontSize: 16, fontWeight: "700" },
  result: { marginTop: 24, padding: 20, backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.cardBorder, alignItems: "center" },
  resultTitle: { color: theme.colors.textMuted, fontSize: 14 },
  bigValue: { color: theme.colors.gold, fontSize: 34, fontWeight: "bold", marginVertical: 8 },
  resultText: { color: theme.colors.textMuted, fontSize: 14, marginBottom: 2 },
  macroGrid: { flexDirection: "row", gap: 12, marginTop: 16, width: "100%" },
  macroBox: { flex: 1, backgroundColor: theme.colors.overlay, borderRadius: theme.radius.md, padding: 12, alignItems: "center" },
  macroLabel: { color: theme.colors.textMuted, fontSize: 12 },
  macroValue: { color: theme.colors.text, fontSize: 18, fontWeight: "700", marginTop: 4 },
});
