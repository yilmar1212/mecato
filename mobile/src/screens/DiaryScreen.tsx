import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getTodayEntries, getPlan } from "../api";
import { theme } from "../theme";
import { useNavigation } from "@react-navigation/native";

const DAILY_TARGET = 2094;

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
  snack: "Snack",
};

const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"];

export default function DiaryScreen({ token }: { token: string }) {
  const navigation = useNavigation<any>();
  const [data, setData] = useState<Awaited<ReturnType<typeof getTodayEntries>> | null>(null);
  const [plan, setPlan] = useState<{ targetCalories: number; proteinTarget: number; carbsTarget: number; fatTarget: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getTodayEntries(token), getPlan(token)])
      .then(([entriesData, planData]) => {
        setData(entriesData);
        setPlan(planData.plan);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={theme.colors.gold} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }
  if (!data) return null;

  const target = plan?.targetCalories ?? DAILY_TARGET;
  const pTarget = plan?.proteinTarget ?? 162;
  const cTarget = plan?.carbsTarget ?? 178;
  const fTarget = plan?.fatTarget ?? 81;

  const caloriesPct = Math.min(data.totals.calories / target, 1);
  const proteinPct = Math.min(data.totals.protein / pTarget, 1);
  const carbsPct = Math.min(data.totals.carbs / cTarget, 1);
  const fatPct = Math.min(data.totals.fat / fTarget, 1);

  const byMeal = (mealType: string) => data.entries.filter((e) => e.mealType === mealType);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Hoy</Text>
        <TouchableOpacity onPress={() => navigation.getParent()?.navigate("Cuenta")}>
          <Ionicons name="settings-outline" size={26} color={theme.colors.gold} />
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.kcalLabel}>kcal</Text>
          <Text style={styles.kcalValue}>
            {Math.round(data.totals.calories)} / {Math.round(target)}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${caloriesPct * 100}%`, backgroundColor: theme.colors.gold }]} />
        </View>

        <View style={styles.macrosRow}>
          <View style={styles.macroCol}>
            <Text style={styles.macroLabel}>Proteínas</Text>
            <Text style={styles.macroValue}>{Math.round(data.totals.protein)} / {Math.round(pTarget)} g</Text>
            <View style={styles.macroTrack}>
              <View style={[styles.macroFill, { width: `${proteinPct * 100}%`, backgroundColor: theme.colors.green }]} />
            </View>
          </View>
          <View style={styles.macroCol}>
            <Text style={styles.macroLabel}>Carbos</Text>
            <Text style={styles.macroValue}>{Math.round(data.totals.carbs)} / {Math.round(cTarget)} g</Text>
            <View style={styles.macroTrack}>
              <View style={[styles.macroFill, { width: `${carbsPct * 100}%`, backgroundColor: theme.colors.blue }]} />
            </View>
          </View>
          <View style={styles.macroCol}>
            <Text style={styles.macroLabel}>Grasas</Text>
            <Text style={styles.macroValue}>{Math.round(data.totals.fat)} / {Math.round(fTarget)} g</Text>
            <View style={styles.macroTrack}>
              <View style={[styles.macroFill, { width: `${fatPct * 100}%`, backgroundColor: theme.colors.red }]} />
            </View>
          </View>
        </View>
      </View>

      {MEAL_ORDER.map((mealType) => {
        const items = byMeal(mealType);
        return (
          <View key={mealType} style={styles.card}>
            <Text style={styles.mealTitle}>{MEAL_LABELS[mealType]}</Text>
            {items.length === 0 ? (
              <Text style={styles.emptyMeal}>Sin registros</Text>
            ) : (
              items.map((item) => (
                <View key={item.id} style={styles.entryRow}>
                  <Text style={styles.entryName}>{item.foodName}</Text>
                  <Text style={styles.entryDetail}>
                    {item.grams} g · {Math.round(item.calories)} kcal
                  </Text>
                </View>
              ))
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 32, fontWeight: "bold", color: theme.colors.text },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.cardBorder },
  cardHeader: { alignItems: "center", marginBottom: 12 },
  kcalLabel: { color: theme.colors.textMuted, fontSize: 14 },
  kcalValue: { color: theme.colors.text, fontSize: 28, fontWeight: "bold" },
  progressTrack: { height: 10, backgroundColor: theme.colors.overlay, borderRadius: 5, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5 },
  macrosRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 16, gap: 8 },
  macroCol: { flex: 1 },
  macroLabel: { color: theme.colors.textMuted, fontSize: 12 },
  macroValue: { color: theme.colors.text, fontSize: 13, fontWeight: "600", marginVertical: 4 },
  macroTrack: { height: 6, backgroundColor: theme.colors.overlay, borderRadius: 3, overflow: "hidden" },
  macroFill: { height: "100%" },
  mealTitle: { color: theme.colors.text, fontSize: 18, fontWeight: "700", marginBottom: 8 },
  emptyMeal: { color: theme.colors.textMuted, fontSize: 14 },
  entryRow: { paddingVertical: 6, borderBottomWidth: 1, borderColor: theme.colors.cardBorder },
  entryName: { color: theme.colors.text, fontSize: 15, fontWeight: "600" },
  entryDetail: { color: theme.colors.textMuted, fontSize: 13 },
  error: { color: theme.colors.red, textAlign: "center", marginTop: 40 },
});
