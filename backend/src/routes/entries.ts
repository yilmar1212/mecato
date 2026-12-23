import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db.js";
import { mealEntries, foods } from "../schema.js";
import { eq, and, gte, lt } from "drizzle-orm";

const createEntrySchema = z.object({
  foodId: z.string().uuid(),
  grams: z.number().positive(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  consumedAt: z.string().datetime().optional(),
});

export async function entryRoutes(server: FastifyInstance) {
  // Registrar una comida (hoy almorcé 150g de arroz)
  server.post("/entries", { preHandler: [server.authenticate] }, async (request, reply) => {
    const parsed = createEntrySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.errors[0].message });
    }

    const { foodId, grams, mealType, consumedAt } = parsed.data;
    const userId = (request.user as { userId: string }).userId;

    const [food] = await db.select().from(foods).where(eq(foods.id, foodId)).limit(1);
    if (!food) {
      return reply.code(404).send({ error: "Alimento no encontrado" });
    }

    const factor = grams / 100;

    const [entry] = await db.insert(mealEntries).values({
      userId,
      foodId,
      grams,
      mealType,
      caloriesSnapshot: food.caloriesPer100g * factor,
      proteinSnapshot: food.proteinPer100g * factor,
      carbsSnapshot: food.carbsPer100g * factor,
      fatSnapshot: food.fatPer100g * factor,
      consumedAt: consumedAt ? new Date(consumedAt) : new Date(),
    }).returning();

    return reply.code(201).send({ entry });
  });

  // Listar entradas de un día (por defecto hoy)
  server.get("/entries", { preHandler: [server.authenticate] }, async (request, reply) => {
    const query = request.query as { date?: string };
    const userId = (request.user as { userId: string }).userId;

    const dateStr = query.date || new Date().toISOString().slice(0, 10);
    const start = new Date(`${dateStr}T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    const entries = await db
      .select({
        id: mealEntries.id,
        foodId: mealEntries.foodId,
        foodName: foods.name,
        grams: mealEntries.grams,
        mealType: mealEntries.mealType,
        calories: mealEntries.caloriesSnapshot,
        protein: mealEntries.proteinSnapshot,
        carbs: mealEntries.carbsSnapshot,
        fat: mealEntries.fatSnapshot,
        consumedAt: mealEntries.consumedAt,
      })
      .from(mealEntries)
      .innerJoin(foods, eq(mealEntries.foodId, foods.id))
      .where(
        and(
          eq(mealEntries.userId, userId),
          gte(mealEntries.consumedAt, start),
          lt(mealEntries.consumedAt, end)
        )
      );

    const totals = entries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein,
        carbs: acc.carbs + e.carbs,
        fat: acc.fat + e.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return reply.send({ entries, totals, date: dateStr });
  });

    server.delete("/entries/:id", { preHandler: [server.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = (request.user as { userId: string }).userId;

    const deleted = await db
      .delete(mealEntries)
      .where(and(eq(mealEntries.id, id), eq(mealEntries.userId, userId)))
      .returning({ id: mealEntries.id });

    if (deleted.length === 0) {
      return reply.code(404).send({ error: "Entrada no encontrada" });
    }

    return reply.send({ deleted: deleted[0] });
  });
}
