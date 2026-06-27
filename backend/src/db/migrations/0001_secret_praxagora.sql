ALTER TYPE "public"."user_role" ADD VALUE 'CUSTOMER';--> statement-breakpoint
ALTER TABLE "customers" DROP CONSTRAINT "customers_store_id_stores_id_fk";
--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" DROP COLUMN "store_id";