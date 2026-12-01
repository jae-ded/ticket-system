-- Add seasonal_theme column to app_settings for global holiday/seasonal theming
ALTER TABLE public.app_settings
  ADD COLUMN IF NOT EXISTS seasonal_theme TEXT NOT NULL DEFAULT 'none';

-- Ensure only valid seasonal theme keys can be stored
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'app_settings_seasonal_theme_check'
  ) THEN
    ALTER TABLE public.app_settings
      ADD CONSTRAINT app_settings_seasonal_theme_check
      CHECK (
        seasonal_theme IN (
          'none',
          'new_year',
          'lunar_new_year',
          'valentines',
          'holy_week_easter',
          'independence_day',
          'halloween',
          'christmas'
        )
      );
  END IF;
END $$;
