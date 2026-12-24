import { FastifyInstance } from "fastify";
import { z } from "zod";

const analyzeSchema = z.object({
  image: z.string().min(1), // base64 o URI
});

export async function aiRoutes(server: FastifyInstance) {
  server.post("/ai/analyze-food", { preHandler: [server.authenticate] }, async (request, reply) => {
    const parsed = analyzeSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Falta la imagen" });
    }

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) {
      return reply.code(500).send({ error: "GEMINI_API_KEY no configurada" });
    }

    // Aquí va la llamada real a Gemini cuando tengas la API key.
    return reply.send({
      food: "Plato detectado (placeholder)",
      calories: 500,
      protein: 30,
      carbs: 50,
      fat: 20,
    });
  });
}
