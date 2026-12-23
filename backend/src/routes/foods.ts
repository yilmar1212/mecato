import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db.js";
import { foods } from "../schema.js";
import { eq, ilike } from "drizzle-orm";

const createFoodSchema = z.object({
  name: z.string().min(1).max(200),
  caloriesPer100g: z.number().nonnegative(),
  proteinPer100g: z.number().nonnegative().default(0),
  carbsPer100g: z.number().nonnegative().default(0),
  fatPer100g: z.number().nonnegative().default(0),
  source: z.enum(["manual", "icbf", "openfoodfacts", "gemini"]).default("manual"),
  barcode: z.string().max(50).optional(),
});

export async function foodRoutes(server: FastifyInstance) {
  // Crear alimento
  server.post("/foods", async (request, reply) => {
    const parsed = createFoodSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.errors[0].message });
    }

    const [food] = await db.insert(foods).values(parsed.data).returning();
    return reply.code(201).send({ food });
  });

  // Listar alimentos (opcionalmente filtrando por nombre)
  server.get("/foods", async (request, reply) => {
    const query = request.query as { q?: string };
    const result = query.q
      ? await db.select().from(foods).where(ilike(foods.name, `%${query.q}%`)).limit(50)
      : await db.select().from(foods).limit(50);

    return reply.send({ foods: result });
  });

  // Obtener un alimento por id
  server.get("/foods/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const [food] = await db.select().from(foods).where(eq(foods.id, id)).limit(1);
    if (!food) {
      return reply.code(404).send({ error: "Alimento no encontrado" });
    }
    return reply.send({ food });
  });
}
