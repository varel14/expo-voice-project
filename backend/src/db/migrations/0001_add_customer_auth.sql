-- Add password_hash and is_active to customers (for backward compatibility)
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "password_hash" varchar(255);
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "is_active" boolean NOT NULL DEFAULT true;

-- Remove store_id from customers (customers are not tied to a single store)
ALTER TABLE "customers" DROP COLUMN IF EXISTS "store_id";

-- Add user_id to customers (nullable - staff can create customers without user accounts)
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "user_id" uuid REFERENCES users(id) ON DELETE CASCADE;

-- Add CUSTOMER role to user_role enum
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CUSTOMER' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')) THEN
        ALTER TYPE user_role ADD VALUE 'CUSTOMER';
    END IF;
END $$;
