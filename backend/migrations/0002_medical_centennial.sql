DROP TABLE "plans" CASCADE;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "weight_kg" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "height_cm" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "age" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "sex" varchar(10);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "activity_level" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "goal" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "target_calories" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "protein_target" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "carbs_target" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "fat_target" real;