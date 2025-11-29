// Configuração do Supabase
const SUPABASE_URL = 'https://uwvxsmbrxoqcbbowahos.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3dnhzbWJyeG9xY2Jib3dhaG9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MTYzMjEsImV4cCI6MjA3OTk5MjMyMX0.cs-v73WNz8TKgAaiifmfHWGRlsswG456fgofynyEHEE';

// Inicializar cliente Supabase
// O CDN do Supabase (@supabase/supabase-js@2) expõe 'supabase' como objeto global no window
let supabase;
if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  // Fallback: tentar usar o objeto global diretamente
  supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

