import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";

export async function accountRoutes(server: FastifyInstance) {
  // Eliminar cuenta y todos sus datos (cascade en meal_entries)
  server.delete("/account", { preHandler: [server.authenticate] }, async (request, reply) => {
    const userId = (request.user as { userId: string }).userId;

    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning({ id: users.id, email: users.email });

    if (!deleted) {
      return reply.code(404).send({ error: "Usuario no encontrado" });
    }

    return reply.send({ message: "Cuenta eliminada", deleted });
  });
}
