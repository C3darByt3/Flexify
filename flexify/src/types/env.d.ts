declare module "@env" {
  export const SUPABASE_URL: string;
  export const SUPABASE_KEY: string;
  export const supabase = createClient(SUPABASE_URL, SUPABASE_URL);
}
