CREATE TABLE "plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"weight_kg" real NOT NULL,
	"height_cm" real NOT NULL,
	"age" integer NOT NULL,
	"sex" varchar(10) NOT NULL,
	"activity_level" varchar(20) NOT NULL,
	"goal" varchar(10) NOT NULL,
	"bmr" real NOT NULL,
	"tdee" real NOT NULL,
	"target_calories" real NOT NULL,
	"protein_g" real NOT NULL,
	"carbs_g" real NOT NULL,
	"fat_g" real NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "plans_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;