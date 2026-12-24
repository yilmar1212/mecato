import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import "dotenv/config";
import { authRoutes } from "./routes/auth.js";
import { foodRoutes } from "./routes/foods.js";
import { entryRoutes } from "./routes/entries.js";
import { planRoutes } from "./routes/plan.js";
import { aiRoutes } from "./routes/ai.js";
import { accountRoutes } from "./routes/account.js";


declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: any, reply: any) => Promise<void>;
  }
}

const server = Fastify({
  logger: true,
  onProtoPoisoning: "error",
  onConstructorPoisoning: "error",
  bodyLimit: 1_048_576,
  requestTimeout: 120_000,
});

await server.register(cors, { origin: true });
await server.register(jwt, { secret: process.env.JWT_SECRET! });

// Decorador para autenticar rutas protegidas
server.decorate("authenticate", async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: "Token inválido o ausente" });
  }
});

server.get("/health", async () => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

await server.register(authRoutes);
await server.register(foodRoutes);
await server.register(entryRoutes);
await server.register(planRoutes);
await server.register(aiRoutes);
await server.register(accountRoutes);

try {
  await server.listen({ port: Number(process.env.PORT) || 3000, host: "0.0.0.0" });
  console.log(`Servidor corriendo en http://localhost:${process.env.PORT || 3000}`);
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
