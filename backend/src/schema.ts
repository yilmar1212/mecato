import { pgTable, uuid, varchar, timestamp, real, pgEnum, integer } from "drizzle-orm/pg-core";

export const foodSourceEnum = pgEnum("food_source", ["manual", "icbf", "openfoodfacts", "gemini"]);
export const mealTypeEnum = pgEnum("meal_type", ["breakfast", "lunch", "dinner", "snack"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const foods = pgTable("foods", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  caloriesPer100g: real("calories_per_100g").notNull(),
  proteinPer100g: real("protein_per_100g").notNull().default(0),
  carbsPer100g: real("carbs_per_100g").notNull().default(0),
  fatPer100g: real("fat_per_100g").notNull().default(0),
  source: foodSourceEnum("source").notNull().default("manual"),
  barcode: varchar("barcode", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mealEntries = pgTable("meal_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  foodId: uuid("food_id").notNull().references(() => foods.id),
  grams: real("grams").notNull(),
  mealType: mealTypeEnum("meal_type").notNull(),
  caloriesSnapshot: real("calories_snapshot").notNull(),
  proteinSnapshot: real("protein_snapshot").notNull(),
  carbsSnapshot: real("carbs_snapshot").notNull(),
  fatSnapshot: real("fat_snapshot").notNull(),
  consumedAt: timestamp("consumed_at").defaultNow().notNull(),
});

export const plans = pgTable('plans', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  weightKg: real('weight_kg').notNull(),
  heightCm: real('height_cm').notNull(),
  age: integer('age').notNull(),
  sex: varchar('sex', { length: 10 }).notNull(),
  activityLevel: varchar('activity_level', { length: 20 }).notNull(),
  goal: varchar('goal', { length: 10 }).notNull(),
  bmr: real('bmr').notNull(),
  tdee: real('tdee').notNull(),
  targetCalories: real('target_calories').notNull(),
  proteinG: real('protein_g').notNull(),
  carbsG: real('carbs_g').notNull(),
  fatG: real('fat_g').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
