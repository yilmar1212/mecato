# Mecato

App personal para contar calorías y macros, estilo Fitia, con estimación de platos por foto usando Gemini.

## Stack

- **App:** React Native + Expo + TypeScript (Android)
- **Backend:** Node + TypeScript + Fastify
- **Base de datos:** PostgreSQL (Neon) + Drizzle
- **IA:** Gemini (`gemini-3.5-flash-lite`) desde el backend

## Estructura

- `backend/` — API con Fastify, rutas de auth, foods, entries, plan, ai.
- `mobile/` — App Expo con pestañas Diario, Agregar, Foto y Plan.

## Requisitos

- Node 22 LTS
- Cuenta en Neon (PostgreSQL)
- API key de Gemini (https://aistudio.google.com/apikey)
- Android con Expo Go (para probar en el celular)

## Configuración del backend

1. `cd backend && npm install`
2. Copia `.env.example` a `.env` y llena:
   - `DATABASE_URL`: cadena de conexión de Neon
   - `JWT_SECRET`: cadena aleatoria larga
   - `PORT`: 3000
   - `NODE_ENV`: development
   - `GEMINI_API_KEY`: tu API key de Gemini
3. `npm run db:migrate`
4. `npm run dev`

## Configuración de la app

1. `cd mobile && npm install`
2. Copia `.env.example` a `.env` y pon `EXPO_PUBLIC_API_URL=http://TU_IP_LOCAL:3000`
3. `npx expo start`
4. Escanea el QR con Expo Go

## Endpoints principales

- `POST /auth/register`, `POST /auth/login`
- `GET /foods?q=`, `POST /foods`
- `GET /entries`, `POST /entries`, `DELETE /entries/:id`
- `POST /plan/calculate`, `GET /plan`
- `POST /ai/estimate` (foto en base64)

## Seguridad y privacidad

- Las contraseñas se cifran con bcrypt.
- El token JWT viaja en el header `Authorization: Bearer`.
- Las claves (Neon, Gemini) solo viven en el backend (`.env`), nunca en la app.
- Las fotos enviadas a Gemini en capa gratuita pueden usarse para mejorar productos de Google. No envíes datos sensibles.
- Para contribuir: pon tus propias claves en `.env`; no subas `.env` a Git.
