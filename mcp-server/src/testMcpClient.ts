import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { supabase } from './db/supabaseClient'

const TEST_PREFIX = 'MCP QA TEMP '
const TEST_NOTES = 'MCP_INTEGRATION_TEST: temporary local MCP verification record.'

type ToolPayload = Record<string, unknown>
type VendorRow = {
  id: string
  vendor_name: string
  annual_cost: number
  renewal_status: string
  notes: string | null
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function getPayload(result: {
  structuredContent?: unknown
  content?: Array<{ type: string; text?: string }>
  isError?: boolean
  toolResult?: unknown
}): ToolPayload {
  if (result.toolResult && typeof result.toolResult === 'object') {
    return getPayload(result.toolResult as Parameters<typeof getPayload>[0])
  }
  assert(!result.isError, result.content?.map((item) => item.text ?? '').join('\n') || 'MCP tool call failed.')
  assert(result.structuredContent && typeof result.structuredContent === 'object', 'Tool did not return structured content.')
  return result.structuredContent as ToolPayload
}

async function runIntegrationTest(): Promise<void> {
  const port = Number(process.env.PORT) || 3000
  const endpoint = new URL(process.env.MCP_URL || `http://127.0.0.1:${port}/mcp`)
  const headers = process.env.MCP_AUTH_TOKEN
    ? { Authorization: `Bearer ${process.env.MCP_AUTH_TOKEN}` }
    : undefined
  const client = new Client({ name: 'renewalradar-integration-test', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(endpoint, {
    requestInit: headers ? { headers } : undefined,
  })
  let createdId: string | undefined

  try {
    await client.connect(transport)
    const discovery = await client.listTools()
    const tools = discovery.tools.map((tool) => tool.name).sort()
    assert(
      JSON.stringify(tools) === JSON.stringify(['add_vendor', 'list_vendors', 'update_vendor']),
      `Unexpected MCP tools discovered: ${tools.join(', ')}`,
    )

    let invalidInputRejected = false
    try {
      const invalidResult = await client.callTool({
        name: 'add_vendor',
        arguments: {
          vendor_name: `${TEST_PREFIX}INVALID`,
          subscription_name: 'Must not be inserted',
          annual_cost: -1,
          renewal_date: '2027-01-01',
        },
      })
      invalidInputRejected = invalidResult.isError === true
    } catch {
      invalidInputRejected = true
    }
    assert(invalidInputRejected, 'The MCP server did not reject a negative annual_cost.')

    let invalidDateRejected = false
    try {
      const invalidDateResult = await client.callTool({
        name: 'add_vendor',
        arguments: {
          vendor_name: `${TEST_PREFIX}INVALID-DATE`,
          subscription_name: 'Must not be inserted',
          annual_cost: 1,
          renewal_date: '2027-02-30',
        },
      })
      invalidDateRejected = invalidDateResult.isError === true
    } catch {
      invalidDateRejected = true
    }
    assert(invalidDateRejected, 'The MCP server did not reject an invalid calendar date.')

    let invalidUuidRejected = false
    try {
      const invalidUuidResult = await client.callTool({
        name: 'update_vendor',
        arguments: { id: 'not-a-uuid', annual_cost: 1 },
      })
      invalidUuidRejected = invalidUuidResult.isError === true
    } catch {
      invalidUuidRejected = true
    }
    assert(invalidUuidRejected, 'The MCP server did not reject an invalid UUID.')

    const vendorName = `${TEST_PREFIX}${randomUUID()}`
    const addResult = await client.callTool({
      name: 'add_vendor',
      arguments: {
        vendor_name: vendorName,
        subscription_name: 'Temporary integration subscription',
        annual_cost: 1.25,
        billing_cycle: 'Monthly',
        renewal_date: '2027-01-15',
        notes: TEST_NOTES,
      },
    })
    const added = getPayload(addResult)
    const created = added.vendor as VendorRow | undefined
    assert(added.success === true && created?.id, 'add_vendor did not return the created UUID.')
    createdId = created.id

    const listResult = await client.callTool({
      name: 'list_vendors',
      arguments: { search: vendorName, renewal_status: 'Active', limit: 5 },
    })
    const listed = getPayload(listResult)
    const listedRows = listed.vendors as VendorRow[] | undefined
    assert(listed.total_records_returned === 1 && listedRows?.[0]?.id === createdId, 'list_vendors did not return the new record.')

    const updateResult = await client.callTool({
      name: 'update_vendor',
      arguments: { id: createdId, annual_cost: 12.34, renewal_status: 'Under Review' },
    })
    const updated = getPayload(updateResult)
    const updatedRow = updated.vendor as VendorRow | undefined
    assert(
      updated.success === true &&
        updatedRow?.id === createdId &&
        Number(updatedRow.annual_cost) === 12.34 &&
        updatedRow.renewal_status === 'Under Review',
      'update_vendor did not return the changed values.',
    )

    const updatedListResult = await client.callTool({
      name: 'list_vendors',
      arguments: { search: vendorName, renewal_status: 'Under Review', limit: 5 },
    })
    const updatedList = getPayload(updatedListResult)
    const persistedRows = updatedList.vendors as VendorRow[] | undefined
    assert(
      updatedList.total_records_returned === 1 &&
        persistedRows?.[0]?.id === createdId &&
        Number(persistedRows[0].annual_cost) === 12.34,
      'The updated record did not persist through list_vendors.',
    )

    const { data: databaseRow, error } = await supabase
      .from('vendors')
      .select('id, vendor_name, annual_cost, renewal_status, notes')
      .eq('id', createdId)
      .single()
    assert(!error && databaseRow, 'Could not verify the updated record directly in Supabase.')

    console.log(JSON.stringify({
      initialization: 'passed',
      discoveredTools: tools,
      negativeCostValidation: 'passed',
      invalidDateValidation: 'passed',
      invalidUuidValidation: 'passed',
      addVendor: 'passed',
      listVendor: 'passed',
      updateVendor: 'passed',
      databasePersistence: 'passed',
      testVendor: databaseRow,
      cleanupRequired: true,
    }, null, 2))
    createdId = undefined
  } catch (error) {
    if (createdId) await deleteTestRecord(createdId)
    throw error
  } finally {
    await client.close().catch(() => undefined)
  }
}

async function deleteTestRecord(id: string): Promise<void> {
  const { data, error } = await supabase
    .from('vendors')
    .select('id, vendor_name, notes')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error('Could not verify the temporary record before cleanup.')
  if (!data || !data.vendor_name.startsWith(TEST_PREFIX) || data.notes !== TEST_NOTES) {
    throw new Error('Cleanup refused: record does not match the integration-test marker.')
  }

  const { data: deleted, error: deleteError } = await supabase
    .from('vendors')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()
  if (deleteError || !deleted) throw new Error('Could not remove the temporary integration-test record.')
}

async function cleanupIntegrationTestRecord(id: string): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error('Cleanup requires a valid vendor UUID.')
  }
  await deleteTestRecord(id)
  console.log('Temporary MCP integration-test record removed.')
}

async function main(): Promise<void> {
  const [mode, id] = process.argv.slice(2)
  if (mode === 'cleanup') {
    if (!id) throw new Error('Pass the test vendor UUID to cleanup.')
    await cleanupIntegrationTestRecord(id)
    return
  }
  await runIntegrationTest()
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'MCP integration test failed.')
  process.exitCode = 1
})
