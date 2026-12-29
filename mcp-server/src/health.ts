import { lookup, resolve4, resolve6 } from 'node:dns/promises'
import type { RequestHandler } from 'express'
import { supabase } from './db/supabaseClient'

const DNS_DIAGNOSTIC_HOST = 'afzuzswsuqewwzdywwhor.supabase.co'

type DiagnosticError = {
  name: string
  message: string
  details?: string
  hint?: string
  code?: string | number
  syscall?: string
  hostname?: string
  address?: string
  port?: number
  status?: number
  statusCode?: number
  cause?: DiagnosticError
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
        const parsed = new URL(url)
        return `${parsed.protocol}//${parsed.host}/[REDACTED]`
      } catch {
        return '[REDACTED_URL]'
      }
    })
    .slice(0, 500)
}

function describeError(error: unknown, depth = 0): DiagnosticError {
  if (!error || typeof error !== 'object') {
    return { name: 'Error', message: redactSecrets(String(error)) }
  }

  const source = error as Record<string, unknown>
  const description: DiagnosticError = {
    name: typeof source.name === 'string' ? source.name : 'Error',
    message: redactSecrets(typeof source.message === 'string' ? source.message : 'Unknown error'),
  }

  if (typeof source.details === 'string' && source.details) {
    description.details = redactSecrets(source.details)
  }
  if (typeof source.hint === 'string' && source.hint) {
    description.hint = redactSecrets(source.hint)
  }

  for (const key of ['code', 'syscall', 'hostname', 'address', 'port', 'status', 'statusCode'] as const) {
    const value = source[key]
    if (typeof value === 'string' || typeof value === 'number') description[key] = value as never
  }

  if (depth < 4 && source.cause !== undefined) {
    description.cause = describeError(source.cause, depth + 1)
  }

  return description
}

function logHealthFailure(error: unknown): void {
  let host = 'unavailable'
  try {
    host = new URL(process.env.SUPABASE_URL ?? '').host
  } catch {
    // The URL parser error is included in the sanitized cause, not logged directly.
  }

  console.error('[health] Supabase vendors count request failed', JSON.stringify({
    request: {
      method: 'HEAD',
      host,
      path: '/rest/v1/vendors?select=*',
      countPreference: 'exact',
    },
    error: describeError(error),
  }))
}

async function runDnsDiagnostic<T>(operation: () => Promise<T>) {
  try {
    return { result: await operation() }
  } catch (error) {
    const diagnostic = describeError(error)
    return {
      error: {
        code: diagnostic.code ?? null,
        message: diagnostic.message,
      },
    }
  }
}

async function getDnsDiagnostics() {
  const [lookupResult, resolve4Result, resolve6Result] = await Promise.all([
    runDnsDiagnostic(() => lookup(DNS_DIAGNOSTIC_HOST)),
    runDnsDiagnostic(() => resolve4(DNS_DIAGNOSTIC_HOST)),
    runDnsDiagnostic(() => resolve6(DNS_DIAGNOSTIC_HOST)),
  ])

  return {
    hostname: DNS_DIAGNOSTIC_HOST,
    lookup: lookupResult,
    resolve4: resolve4Result,
    resolve6: resolve6Result,
  }
}

export const healthHandler: RequestHandler = async (_request, response) => {
  const dns = await getDnsDiagnostics()

  try {
    const { error } = await supabase
      .from('vendors')
      .select('*', { count: 'exact', head: true })

    if (error) {
      logHealthFailure(error)
      response.status(500).json({
        status: 'error',
        error: 'Supabase connectivity check failed.',
        dns,
      })
      return
    }

    response.json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
      dns,
    })
  } catch (error) {
    logHealthFailure(error)
    response.status(500).json({
      status: 'error',
      error: 'Supabase connectivity check failed.',
      dns,
    })
  }
}
