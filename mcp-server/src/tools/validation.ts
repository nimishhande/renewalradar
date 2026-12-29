import { z } from 'zod'

export const billingCycleSchema = z.enum(['Monthly', 'Quarterly', 'Annual'])
export const renewalStatusSchema = z.enum(['Active', 'Under Review', 'Renewed', 'Cancelled'])

function isCalendarDate(value: string): boolean {
  const year = Number(value.slice(0, 4))
  if (year < 1) return false

  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const renewalDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must use YYYY-MM-DD format.')
  .refine(isCalendarDate, 'Must be a real calendar date.')

export function safeDatabaseError(operation: string, error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      ? error.code
      : undefined

  if (code === '42501') {
    return `The database access policy rejected the request to ${operation} vendor records.`
  }
  if (code === '23505') {
    return 'A vendor record conflicts with an existing unique value.'
  }

  return `Unable to ${operation} vendor records because of a database error.`
}

export function toolSuccess(data: Record<string, unknown>, message: string) {
  const result = { success: true, message, ...data }
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    structuredContent: result,
  }
}

export function toolFailure(message: string) {
  const result = { success: false, error: message }
  return {
    isError: true,
    content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    structuredContent: result,
  }
}
