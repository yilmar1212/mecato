import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { getEntriesByDate, getPlan } from "../api";
import { theme } from "../theme";

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
  snack: "Snack",
};

const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"];
const DAY_LABELS = ["D", "L", "M", "M", "J", "V", "S"];

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function getWeekDays(base: Date) {
  const day = base.getDay();
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((day + 6) % 7));
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function DiaryScreen({ token }: { token: string }) {
  const navigation = useNavigation<any>();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [data, setData] = useState<Awaited<ReturnType<typeof getEntriesByDate>> | null>(null);
  const [plan, setPlan] = useState<{ targetCalories: number; proteinTarget: number; carbsTarget: number; fatTarget: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const weekDays = getWeekDays(selectedDate);
  const isToday = toISODate(selectedDate) === toISODate(new Date());

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      Promise.all([getEntriesByDate(token, toISODate(selectedDate)), getPlan(token)])
        .then(([entriesData, planData]) => {
          if (!active) return;
          setData(entriesData);
          setPlan(planData.plan);
          setError(null);
        })
        .catch((err) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [token, selectedDate])
  );

  if (loading && !data) {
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

  const target = plan?.targetCalories ?? 2094;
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
        <Text style={styles.title}>{isToday ? "Hoy" : toISODate(selectedDate)}</Text>
        <TouchableOpacity onPress={() => navigation.getParent()?.navigate("Cuenta")}>
          <Ionicons name="settings-outline" size={26} color={theme.colors.gold} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {weekDays.map((d) => {
          const iso = toISODate(d);
          const isSelected = iso === toISODate(selectedDate);
          const today = iso === toISODate(new Date());
          return (
            <TouchableOpacity
              key={iso}
              style={[styles.dayCol, isSelected && styles.dayColSelected]}
              onPress={() => setSelectedDate(d)}
            >
              <Text style={[styles.dayLabel, isSelected && styles.dayLabelSelected]}>{DAY_LABELS[d.getDay()]}</Text>
              <Text style={[styles.dayNumber, isSelected && styles.dayNumberSelected]}>{d.getDate()}</Text>
              {today && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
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
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 32, fontWeight: "bold", color: theme.colors.text },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  dayCol: { alignItems: "center", paddingVertical: 8, paddingHorizontal: 10, borderRadius: theme.radius.md },
  dayColSelected: { backgroundColor: theme.colors.gold },
  dayLabel: { color: theme.colors.textMuted, fontSize: 12 },
  dayLabelSelected: { color: "#000", fontWeight: "700" },
  dayNumber: { color: theme.colors.text, fontSize: 16, fontWeight: "600", marginTop: 2 },
  dayNumberSelected: { color: "#000" },
  todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: theme.colors.gold, marginTop: 4 },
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
