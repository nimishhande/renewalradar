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

type SafeNetworkError = {
  name: string
  message: string
  code?: string | number
  syscall?: string
  hostname?: string
  address?: string
  port?: number
  cause?: SafeNetworkError
}

function redactSecrets(value: string): string {
  let safeValue = value
  for (const [name, secret] of Object.entries(process.env)) {
    if (secret && /(?:SECRET|KEY|TOKEN|PASSWORD|CREDENTIAL)/i.test(name)) {
      safeValue = safeValue.split(secret).join('[REDACTED]')
    }
  }

  return safeValue
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .replace(/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/https?:\/\/[^\s"'<>]+/gi, (url) => {
      try {
        return new URL(url).origin
      } catch {
        return '[REDACTED_URL]'
      }
    })
    .slice(0, 500)
}

function describeNetworkError(error: unknown, depth = 0): SafeNetworkError {
  if (!error || typeof error !== 'object') {
    return { name: 'Error', message: redactSecrets(String(error)) }
  }

  const source = error as Record<string, unknown>
  const description: SafeNetworkError = {
    name: typeof source.name === 'string' ? source.name : 'Error',
    message: redactSecrets(typeof source.message === 'string' ? source.message : 'Unknown error'),
  }

  for (const key of ['code', 'syscall', 'hostname', 'address', 'port'] as const) {
    const value = source[key]
    if (typeof value === 'string' || typeof value === 'number') description[key] = value as never
  }

  if (depth < 4 && source.cause !== undefined) {
    description.cause = describeNetworkError(source.cause, depth + 1)
  }

  return description
}

function getRequestUrl(input: RequestInfo | URL): URL | undefined {
  try {
    if (input instanceof URL) return input
    return new URL(typeof input === 'string' ? input : input.url)
  } catch {
    return undefined
  }
}

const diagnosticFetch: typeof fetch = async (input, init) => {
  try {
    return await fetch(input, init)
  } catch (error) {
    const requestUrl = getRequestUrl(input)
    let fallbackHost = 'unavailable'
    try {
      fallbackHost = new URL(supabaseUrl).host
    } catch {
      // The invalid URL value itself is deliberately not logged.
    }

    console.error('[supabase] outbound fetch rejected', JSON.stringify({
      request: {
        method: init?.method ?? (input instanceof Request ? input.method : 'GET'),
        host: requestUrl?.host ?? fallbackHost,
        path: requestUrl?.pathname ?? 'unavailable',
      },
      error: describeNetworkError(error),
    }))

    throw error
  }
}

export const supabase = createClient(supabaseUrl, serviceRoleKey, {
  global: { fetch: diagnosticFetch },
})
