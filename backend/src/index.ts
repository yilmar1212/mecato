import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import "dotenv/config";
import { authRoutes } from "./routes/auth.js";

const server = Fastify({
  logger: true,
  onProtoPoisoning: "error",
  onConstructorPoisoning: "error",
  bodyLimit: 1_048_576,
  requestTimeout: 120_000,
});

await server.register(cors, { origin: true });
await server.register(jwt, { secret: process.env.JWT_SECRET! });

server.get("/health", async () => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

await server.register(authRoutes);

try {
  await server.listen({ port: Number(process.env.PORT) || 3000, host: "0.0.0.0" });
  console.log(`Servidor corriendo en http://localhost:${process.env.PORT || 3000}`);
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
