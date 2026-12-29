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

const inputSchema = {
  vendor_name: z.string().trim().min(1).max(160).describe('Vendor name.'),
  subscription_name: z.string().trim().min(1).max(200).describe('Subscription or plan name.'),
  annual_cost: z.number().finite().min(0).describe('Non-negative annual cost.'),
  billing_cycle: billingCycleSchema.default('Annual').describe('Billing cycle; defaults to Annual.'),
  renewal_date: renewalDateSchema.describe('Renewal date in YYYY-MM-DD format.'),
  renewal_status: renewalStatusSchema.default('Active').describe('Renewal status; defaults to Active.'),
  notes: z.string().trim().max(4000).optional().describe('Optional notes.'),
}

export function registerAddVendorTool(server: McpServer): void {
  server.registerTool(
    'add_vendor',
    {
      title: 'Add vendor',
      description: 'Add a vendor subscription record to RenewalRadar.',
      inputSchema,
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async (input) => {
      try {
        const { data, error } = await supabase
          .from('vendors')
          .insert({
            vendor_name: input.vendor_name,
            subscription_name: input.subscription_name,
            annual_cost: input.annual_cost,
            billing_cycle: input.billing_cycle,
            renewal_date: input.renewal_date,
            renewal_status: input.renewal_status,
            notes: input.notes || null,
          })
          .select('*')
          .single()

        if (error) return toolFailure(safeDatabaseError('add', error))
        if (!data) return toolFailure('The vendor was not created.')

        return toolSuccess({ vendor: data }, `Vendor ${data.vendor_name} was added.`)
      } catch (error) {
        return toolFailure(safeDatabaseError('add', error))
      }
    },
  )
}
