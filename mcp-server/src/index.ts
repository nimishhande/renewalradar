import 'dotenv/config'
import { timingSafeEqual } from 'node:crypto'
import express, { type ErrorRequestHandler, type Request, type Response } from 'express'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { healthHandler } from './health'
import { registerAddVendorTool } from './tools/addVendor'
import { registerListVendorsTool } from './tools/listVendors'
import { registerUpdateVendorTool } from './tools/updateVendor'

const isProduction = process.env.NODE_ENV === 'production'
const authToken = process.env.MCP_AUTH_TOKEN
const configuredHosts = (process.env.MCP_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((allowedHost) => allowedHost.trim().toLowerCase())
  .filter(Boolean)

if (isProduction && (!authToken || authToken.length < 32)) {
  throw new Error('MCP_AUTH_TOKEN must be configured with at least 32 characters in production.')
}
if (isProduction && configuredHosts.length === 0) {
  throw new Error('MCP_ALLOWED_HOSTS must list the public hostnames in production.')
}

const port = Number(process.env.PORT) || 3000
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port number.')
}

const host = isProduction ? process.env.HOST || '0.0.0.0' : '127.0.0.1'
const allowedHosts = new Set(
  isProduction ? configuredHosts : ['localhost', '127.0.0.1', '[::1]'],
)

function createMcpServer(): McpServer {
  const server = new McpServer({ name: 'renewalradar', version: '1.0.0' })
  registerAddVendorTool(server)
  registerListVendorsTool(server)
  registerUpdateVendorTool(server)
  return server
}

function mcpAccessGuard(request: Request, response: Response, next: (error?: unknown) => void): void {
  const hostHeader = request.get('host')
  let requestHost = ''
  try {
    if (hostHeader) requestHost = new URL(`http://${hostHeader}`).hostname.toLowerCase()
  } catch {
    response.status(400).json({ error: 'Invalid host header.' })
    return
  }

  if (!requestHost || !allowedHosts.has(requestHost)) {
    response.status(421).json({ error: 'This host is not allowed to access the MCP endpoint.' })
    return
  }

  if (authToken) {
    const authorization = request.get('authorization') ?? ''
    const provided = Buffer.from(authorization.startsWith('Bearer ') ? authorization.slice(7) : '')
    const expected = Buffer.from(authToken)
    const matches = provided.length === expected.length && timingSafeEqual(provided, expected)
    if (!matches) {
      response.set('WWW-Authenticate', 'Bearer realm="RenewalRadar"')
      response.status(401).json({ error: 'A valid bearer token is required.' })
      return
    }
  }

  next()
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '256kb' }))
app.get('/health', healthHandler)
app.use('/mcp', mcpAccessGuard)

app.post('/mcp', async (request, response) => {
  const server = createMcpServer()
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

  try {
    await server.connect(transport)
    await transport.handleRequest(request, response, request.body)
    response.on('close', () => {
      void transport.close().catch(() => undefined)
      void server.close().catch(() => undefined)
    })
  } catch {
    console.error('MCP request failed.')
    if (!response.headersSent) {
      response.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal server error.' },
        id: null,
      })
    }
    void transport.close().catch(() => undefined)
    void server.close().catch(() => undefined)
  }
})

const methodNotAllowed = (_request: Request, response: Response) => {
  response.status(405).json({ error: 'This stateless MCP endpoint accepts POST requests only.' })
}
app.get('/mcp', methodNotAllowed)
app.delete('/mcp', methodNotAllowed)

const safeExpressErrors: ErrorRequestHandler = (error, _request, response, _next) => {
  if (response.headersSent) return
  const isBadJson = error instanceof SyntaxError && 'body' in error
  response.status(isBadJson ? 400 : 500).json({
    error: isBadJson ? 'Invalid JSON request body.' : 'Request could not be processed.',
  })
}
app.use(safeExpressErrors)

const httpServer = app.listen(port, host, () => {
  console.log(`MCP server running on ${host}:${port}; endpoint /mcp`)
})

function shutDown(): void {
  httpServer.close(() => process.exit(0))
}

process.on('SIGINT', shutDown)
process.on('SIGTERM', shutDown)
