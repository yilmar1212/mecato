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

export async function getEntriesByDate(token: string, date?: string) {
  const url = date ? `${API_URL}/entries?date=${date}` : `${API_URL}/entries`;
  const res = await fetch(url, {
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

export async function savePlan(token: string, input: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: "male" | "female";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goal: "lose" | "maintain" | "gain";
}) {
  const res = await fetch(`${API_URL}/plan`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al guardar el plan");
  return data as { plan: any };
}

export async function getPlan(token: string) {
  const res = await fetch(`${API_URL}/plan`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al leer el plan");
  return data as { plan: null | {
    weightKg: number;
    heightCm: number;
    age: number;
    sex: string;
    activityLevel: string;
    goal: string;
    targetCalories: number;
    proteinTarget: number;
    carbsTarget: number;
    fatTarget: number;
  } };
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

export async function deleteEntry(token: string, id: string) {
  const res = await fetch(`${API_URL}/entries/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al eliminar la entrada");
  return data;
}
