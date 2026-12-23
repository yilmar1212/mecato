import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { getTodayEntries } from "../api";

export default function DiaryScreen({ token }: { token: string }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getTodayEntries>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTodayEntries(token)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleDelete = async (id: string) => {
    try {
      const { deleteEntry } = await import("../api");
      await deleteEntry(token, id);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error)
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  if (!data) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Hoy ({data.date})</Text>
      <View style={styles.totals}>
        <Text style={styles.totalText}>Calorías: {Math.round(data.totals.calories)}</Text>
        <Text style={styles.totalText}>Proteína: {Math.round(data.totals.protein)} g</Text>
        <Text style={styles.totalText}>Carbos: {Math.round(data.totals.carbs)} g</Text>
        <Text style={styles.totalText}>Grasa: {Math.round(data.totals.fat)} g</Text>
      </View>
      <FlatList
        data={data.entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.entry}>
            <View style={{ flex: 1 }}>
              <Text style={styles.entryName}>{item.foodName}</Text>
              <Text style={styles.entryDetail}>
                {item.grams} g · {Math.round(item.calories)} kcal
              </Text>
              <Text style={styles.entryMeal}>{item.mealType}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.delete}>Borrar</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aún no has registrado comidas hoy</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  totals: { padding: 16, backgroundColor: "#f1f5f9", borderRadius: 8, marginBottom: 16 },
  totalText: { fontSize: 16 },
  entry: { padding: 12, borderBottomWidth: 1, borderColor: "#eee" },
  entryName: { fontSize: 16, fontWeight: "600" },
  entryDetail: { fontSize: 14, color: "#555" },
  entryMeal: { fontSize: 12, color: "#999" },
  empty: { textAlign: "center", marginTop: 32, color: "#999" },
  error: { color: "red", textAlign: "center", marginTop: 32 },
});

