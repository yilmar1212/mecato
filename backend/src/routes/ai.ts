import { FastifyInstance } from "fastify";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";

const estimateSchema = z.object({
  imageBase64: z.string().min(100),
  mimeType: z.string().default("image/jpeg"),
});

export async function aiRoutes(server: FastifyInstance) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  server.post("/ai/estimate", { preHandler: [server.authenticate], config: { bodyLimit: 10 * 1024 * 1024 } }, async (request, reply) => {
    const parsed = estimateSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Imagen inválida o faltante" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return reply.code(500).send({ error: "GEMINI_API_KEY no configurada en el servidor" });
    }

    const { imageBase64, mimeType } = parsed.data;

    const prompt = `Eres un nutricionista. Analiza la foto de este plato de comida colombiana o general.
Devuelve SOLO un JSON válido, sin texto adicional, con esta forma exacta:
{
  "name": "nombre corto del plato",
  "estimatedGrams": 350,
  "calories": 520,
  "protein": 30,
  "carbs": 45,
  "fat": 20,
  "confidence": "high" | "medium" | "low",
  "notes": "breve explicación de lo que ves y por qué estimaste esos valores"
}
Los valores de calories, protein, carbs y fat deben corresponder a la porción estimada (estimatedGrams), no a 100 g.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: imageBase64 } },
            ],
          },
        ],
      });

      const text = response.text ?? "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return reply.code(502).send({ error: "Gemini no devolvió un JSON válido" });
      }

      const estimate = JSON.parse(jsonMatch[0]);
      return reply.send({ estimate });
    } catch (err: any) {
      server.log.error(err);
      return reply.code(502).send({ error: "Error al consultar Gemini" });
    }
  });
}
