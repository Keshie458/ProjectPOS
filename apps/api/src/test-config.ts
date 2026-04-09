import * as dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

async function validateSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('--- Supabase Key Check ---');
  console.log('URL found:', url ? '✅ Yes' : '❌ Missing');
  console.log('Key found:', key ? '✅ Yes' : '❌ Missing');

  if (!url || !key) return;

  const supabase = createClient(url, key);

  const { data, error } = await supabase.auth.admin.listUsers();

  if (error) {
    console.log('❌ Connection Failed:', error.message);
  } else {
    console.log('✅ Connection Successful! Keys are correct.');
  }
}

validateSupabase();