import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://ovyhqiyiinbbobbwafnf.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92eWhxaXlpaW5iYm9iYndhZm5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwNzkzNDEsImV4cCI6MjEwNDY1NTM0MX0.QMf2RYeEaEivw1VJvhpHFMRW0uUvCVu9wc1eFRo2rHg'
);
