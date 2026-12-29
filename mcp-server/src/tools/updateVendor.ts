import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { supabase } from '../db/supabaseClient'
import {
  billingCycleSchema,
  renewalDateSchema,
  renewalStatusSchema,
  safeDatabaseError,
  toolFailure,
  toolSuccess,
} from './validation'

const inputSchema = z.object({
  id: z.string().uuid().describe('UUID of the vendor record to update.'),
  vendor_name: z.string().trim().min(1).max(160).optional(),
  subscription_name: z.string().trim().min(1).max(200).optional(),
  annual_cost: z.number().finite().min(0).optional(),
  billing_cycle: billingCycleSchema.optional(),
  renewal_date: renewalDateSchema.optional(),
  renewal_status: renewalStatusSchema.optional(),
  notes: z.string().trim().max(4000).optional(),
}).strict().refine(
  (input) => Object.entries(input).some(([key, value]) => key !== 'id' && value !== undefined),
  'Supply at least one vendor field to update.',
)

export function registerUpdateVendorTool(server: McpServer): void {
  server.registerTool(
    'update_vendor',
    {
      title: 'Update vendor',
      description: 'Update supplied fields on an existing RenewalRadar vendor record using its UUID.',
      inputSchema,
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async (input) => {
      try {
        const changes: {
          vendor_name?: string
          subscription_name?: string
          annual_cost?: number
          billing_cycle?: 'Monthly' | 'Quarterly' | 'Annual'
          renewal_date?: string
          renewal_status?: 'Active' | 'Under Review' | 'Renewed' | 'Cancelled'
          notes?: string | null
        } = {}

        if (input.vendor_name !== undefined) changes.vendor_name = input.vendor_name
        if (input.subscription_name !== undefined) changes.subscription_name = input.subscription_name
        if (input.annual_cost !== undefined) changes.annual_cost = input.annual_cost
        if (input.billing_cycle !== undefined) changes.billing_cycle = input.billing_cycle
        if (input.renewal_date !== undefined) changes.renewal_date = input.renewal_date
        if (input.renewal_status !== undefined) changes.renewal_status = input.renewal_status
        if (input.notes !== undefined) changes.notes = input.notes || null

        const { data, error } = await supabase
          .from('vendors')
          .update(changes)
          .eq('id', input.id)
          .select('*')
          .maybeSingle()

        if (error) return toolFailure(safeDatabaseError('update', error))
        if (!data) return toolFailure(`No vendor record exists with ID ${input.id}.`)

        return toolSuccess({ vendor: data }, `Vendor ${data.vendor_name} was updated.`)
      } catch (error) {
        return toolFailure(safeDatabaseError('update', error))
      }
    },
  )
}
