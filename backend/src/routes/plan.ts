import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";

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
      return reply.code(400).send({ error: parsed.error.errors[0].message });
    }

    const { weightKg, heightCm, age, sex, activityLevel, goal } = parsed.data;

    const bmr =
      sex === "male"
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

    const tdee = bmr * activityFactors[activityLevel];

    let targetCalories = tdee;
    if (goal === "lose") targetCalories = tdee - 500;
    if (goal === "gain") targetCalories = tdee + 300;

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

  server.put("/plan", { preHandler: [server.authenticate] }, async (request, reply) => {
    const parsed = planSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.errors[0].message });
    }

    const { weightKg, heightCm, age, sex, activityLevel, goal } = parsed.data;
    const userId = (request.user as { userId: string }).userId;

    const bmr =
      sex === "male"
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

    const tdee = bmr * activityFactors[activityLevel];
    let targetCalories = tdee;
    if (goal === "lose") targetCalories = tdee - 500;
    if (goal === "gain") targetCalories = tdee + 300;

    const proteinG = (targetCalories * 0.3) / 4;
    const carbsG = (targetCalories * 0.4) / 4;
    const fatG = (targetCalories * 0.3) / 9;

    const [updated] = await db
      .update(users)
      .set({
        weightKg,
        heightCm,
        age,
        sex,
        activityLevel,
        goal,
        targetCalories: Math.round(targetCalories),
        proteinTarget: Math.round(proteinG),
        carbsTarget: Math.round(carbsG),
        fatTarget: Math.round(fatG),
      })
      .where(eq(users.id, userId))
      .returning();

    return reply.send({
      plan: {
        weightKg: updated.weightKg,
        heightCm: updated.heightCm,
        age: updated.age,
        sex: updated.sex,
        activityLevel: updated.activityLevel,
        goal: updated.goal,
        targetCalories: updated.targetCalories,
        proteinTarget: updated.proteinTarget,
        carbsTarget: updated.carbsTarget,
        fatTarget: updated.fatTarget,
      },
    });
  });

  server.get("/plan", { preHandler: [server.authenticate] }, async (request, reply) => {
    const userId = (request.user as { userId: string }).userId;
    const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!u) {
      return reply.code(404).send({ error: "Usuario no encontrado" });
    }

    if (!u.targetCalories) {
      return reply.send({ plan: null });
    }

    return reply.send({
      plan: {
        weightKg: u.weightKg,
        heightCm: u.heightCm,
        age: u.age,
        sex: u.sex,
        activityLevel: u.activityLevel,
        goal: u.goal,
        targetCalories: u.targetCalories,
        proteinTarget: u.proteinTarget,
        carbsTarget: u.carbsTarget,
        fatTarget: u.fatTarget,
      },
    });
  });
}
