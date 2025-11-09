
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

const supabaseUrl = 'https://ysvgvkerxevvzlzvzymu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlzdmd2a2VyeGV2dnpsenZ6eW11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNTUyNjgsImV4cCI6MjA3NzgzMTI2OH0.wplMFhJkYKApvPGd0V8aDX8dq1hJYYJnuB59DNXWDgE';

// Create and export the Supabase client.
// The app will now connect to Supabase directly using the provided credentials.
export const supabase = createClient<Database>(supabaseUrl, supabaseKey);
