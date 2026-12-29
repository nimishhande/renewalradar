import 'dotenv/config'
import { supabase } from './db/supabaseClient'

async function testConnection() {
  const { data, error } = await supabase.from('vendors').select('*').limit(10)

  if (error) {
    throw new Error(`Supabase query failed: ${error.message}`)
  }

  console.log(JSON.stringify(data, null, 2))
}

testConnection().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
