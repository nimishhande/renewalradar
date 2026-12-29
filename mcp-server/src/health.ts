import type { RequestHandler } from 'express'
import { supabase } from './db/supabaseClient'

export const healthHandler: RequestHandler = async (_request, response) => {
  try {
    const { error } = await supabase
      .from('vendors')
      .select('*', { count: 'exact', head: true })

    if (error) {
      response.status(500).json({ status: 'error', error: error.message })
      return
    }

    response.json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    response.status(500).json({ status: 'error', error: message })
  }
}
