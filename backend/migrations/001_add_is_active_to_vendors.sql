-- Migration: add is_active column to vendors
-- Adds a boolean column `is_active` with default TRUE

ALTER TABLE public.vendors
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;

-- Optional: backfill existing rows to true (if ALTER doesn't set a default for existing rows in your Postgres version)
UPDATE public.vendors SET is_active = true WHERE is_active IS NULL;
