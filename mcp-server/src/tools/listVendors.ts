import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { supabase } from '../db/supabaseClient'
import { renewalStatusSchema, safeDatabaseError, toolFailure, toolSuccess } from './validation'

const PAGE_SIZE = 500
const MAX_SCAN_ROWS = 10_000

const inputSchema = {
  search: z.string().trim().max(120).optional().describe('Case-insensitive search across vendor and subscription names.'),
  renewal_status: renewalStatusSchema.optional().describe('Filter by renewal status.'),
  limit: z.number().int().min(1).max(500).default(100).describe('Maximum records to return; defaults to 100 and is capped at 500.'),
}

export function registerListVendorsTool(server: McpServer): void {
  server.registerTool(
    'list_vendors',
    {
      title: 'List vendors',
      description: 'Retrieve real vendor subscription records, optionally filtered by name and renewal status.',
      inputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    },
    async (input) => {
      try {
        const rows: Record<string, unknown>[] = []
        let offset = 0

        while (true) {
          let query = supabase
            .from('vendors')
            .select('*')
            .order('renewal_date', { ascending: true })
          if (input.renewal_status) query = query.eq('renewal_status', input.renewal_status)

          const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1)
          if (error) return toolFailure(safeDatabaseError('list', error))

          const page = data ?? []
          rows.push(...page)
          if (page.length < PAGE_SIZE) break
          offset += PAGE_SIZE

          if (rows.length >= MAX_SCAN_ROWS) {
            const { data: overflow, error: overflowError } = await query.range(offset, offset)
            if (overflowError) return toolFailure(safeDatabaseError('list', overflowError))
            if (overflow?.length) {
              return toolFailure('The result set is too large to scan safely. Add a status filter or contact an administrator.')
            }
            break
          }
        }

        const term = input.search?.toLowerCase() ?? ''
        const matches = term
          ? rows.filter((vendor) => {
              const vendorName = String(vendor.vendor_name ?? '').toLowerCase()
              const subscriptionName = String(vendor.subscription_name ?? '').toLowerCase()
              return vendorName.includes(term) || subscriptionName.includes(term)
            })
          : rows
        const vendors = matches.slice(0, input.limit)

        return toolSuccess(
          { vendors, total_records_returned: vendors.length },
          `Returned ${vendors.length} vendor record${vendors.length === 1 ? '' : 's'}.`,
        )
      } catch (error) {
        return toolFailure(safeDatabaseError('list', error))
      }
    },
  )
}
