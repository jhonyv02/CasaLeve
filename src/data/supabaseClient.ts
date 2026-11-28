import {createClient} from '@supabase/supabase-js';
// Publishable key is intended for the browser; RLS is the security boundary.
// Never put an sb_secret or service_role key here.
export const supabase=createClient('https://mwbuwkuttcwgeynngkkl.supabase.co','sb_publishable_8knHBHiR1FHVwKNIucR7IA_ysEh1YVx',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
