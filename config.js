// Supabase > Project Settings > API. The anon key is safe in the browser because RLS protects the data.
window.VW={url:"YOUR_SUPABASE_URL",key:"YOUR_SUPABASE_ANON_KEY"};
window.sb=supabase.createClient(VW.url,VW.key);
