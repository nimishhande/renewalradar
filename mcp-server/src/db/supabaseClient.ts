import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    'Missing Supabase configuration: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be set.',
  )
}

export const supabase = createClient(supabaseUrl, serviceRoleKey)
