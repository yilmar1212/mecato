const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al iniciar sesión");
  return data as { user: { id: string; email: string; name: string | null }; token: string };
}

export async function getTodayEntries(token: string) {
  const res = await fetch(`${API_URL}/entries`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al cargar el diario");
  return data as {
    entries: Array<{
      id: string;
      foodName: string;
      grams: number;
      mealType: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    }>;
    totals: { calories: number; protein: number; carbs: number; fat: number };
    date: string;
  };
}

export async function calculatePlan(token: string, input: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: "male" | "female";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goal: "lose" | "maintain" | "gain";
}) {
  const res = await fetch(`${API_URL}/plan/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al calcular el plan");
  return data as {
    bmr: number;
    tdee: number;
    targetCalories: number;
    macros: { proteinG: number; carbsG: number; fatG: number };
  };
}

export async function searchFoods(token: string, q: string) {
  const res = await fetch(`${API_URL}/foods?q=${encodeURIComponent(q)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al buscar alimentos");
  return data as {
    foods: Array<{
      id: string;
      name: string;
      caloriesPer100g: number;
      proteinPer100g: number;
      carbsPer100g: number;
      fatPer100g: number;
    }>;
  };
}

export async function createFood(
  token: string,
  food: {
    name: string;
    caloriesPer100g: number;
    proteinPer100g?: number;
    carbsPer100g?: number;
    fatPer100g?: number;
  }
) {
  const res = await fetch(`${API_URL}/foods`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(food),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al crear alimento");
  return data as {
    food: {
      id: string;
      name: string;
      caloriesPer100g: number;
      proteinPer100g: number;
      carbsPer100g: number;
      fatPer100g: number;
    };
  };
}

export async function createEntry(
  token: string,
  entry: {
    foodId: string;
    grams: number;
    mealType: "breakfast" | "lunch" | "dinner" | "snack";
  }
) {
  const res = await fetch(`${API_URL}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(entry),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al registrar comida");
  return data as {
    entry: {
      id: string;
      foodId: string;
      grams: number;
      mealType: string;
      caloriesSnapshot: number;
      proteinSnapshot: number;
      carbsSnapshot: number;
      fatSnapshot: number;
    };
  };
}


export async function estimateFromPhoto(token: string, imageBase64: string, mimeType: string) {
  const res = await fetch(`${API_URL}/ai/estimate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ imageBase64, mimeType }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al estimar la foto");
  return data as {
    estimate: {
      name: string;
      estimatedGrams: number;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      confidence: string;
      notes: string;
    };
  };
}


export async function deleteEntry(token: string, id: string) {
  const res = await fetch(`${API_URL}/entries/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al borrar entrada");
  return data;
}

export async function getSavedPlan(token: string) {
  const res = await fetch(`${API_URL}/plan`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "No hay plan guardado");
  return data as {
    plan: {
      bmr: number; tdee: number; targetCalories: number;
      proteinG: number; carbsG: number; fatG: number;
      weightKg: number; heightCm: number; age: number;
      sex: string; activityLevel: string; goal: string;
    };
  };
}


export async function deleteAccount(token: string) {
  const res = await fetch(`${API_URL}/account`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al eliminar la cuenta");
  return data;
}
