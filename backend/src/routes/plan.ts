import { FastifyInstance } from "fastify";
import { z } from "zod";

const planSchema = z.object({
  weightKg: z.number().positive(),
  heightCm: z.number().positive(),
  age: z.number().int().positive(),
  sex: z.enum(["male", "female"]),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  goal: z.enum(["lose", "maintain", "gain"]),
});

const activityFactors: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export async function planRoutes(server: FastifyInstance) {
  server.post("/plan/calculate", { preHandler: [server.authenticate] }, async (request, reply) => {
    const parsed = planSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.issues[0].message });
    }

    const { weightKg, heightCm, age, sex, activityLevel, goal } = parsed.data;

    // Mifflin-St Jeor
    const bmr =
      sex === "male"
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

    const tdee = bmr * activityFactors[activityLevel];

    let targetCalories = tdee;
    if (goal === "lose") targetCalories = tdee - 500;
    if (goal === "gain") targetCalories = tdee + 300;

    // Macros: 30% proteína, 40% carbos, 30% grasa
    const proteinG = (targetCalories * 0.3) / 4;
    const carbsG = (targetCalories * 0.4) / 4;
    const fatG = (targetCalories * 0.3) / 9;

    return reply.send({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      targetCalories: Math.round(targetCalories),
      macros: {
        proteinG: Math.round(proteinG),
        carbsG: Math.round(carbsG),
        fatG: Math.round(fatG),
      },
    });
  });
}

