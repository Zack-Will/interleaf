import http from 'node:http'
import express from 'express'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { methodNotAllowed } from '../../../app/src/MethodNotAllowed.mjs'

describe('methodNotAllowed', () => {
  let server
  let baseUrl

  beforeEach(async () => {
    const app = express()
    app.get('/mcp', methodNotAllowed)
    app.delete('/mcp', methodNotAllowed)
    server = http.createServer(app)
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    baseUrl = `http://127.0.0.1:${server.address().port}`
  })

  afterEach(async () => {
    await new Promise(resolve => server.close(resolve))
  })

  for (const method of ['GET', 'DELETE']) {
    it(`answers ${method} with 405 at once instead of holding an SSE stream`, async () => {
      const response = await fetch(`${baseUrl}/mcp`, {
        method,
        headers: { accept: 'application/json, text/event-stream' },
        signal: AbortSignal.timeout(2000),
      })
      expect(response.status).toBe(405)
      expect(response.headers.get('allow')).toBe('POST')
      expect(response.headers.get('content-type')).toMatch(/application\/json/)
      const body = await response.json()
      expect(body).toMatchObject({
        jsonrpc: '2.0',
        error: { code: -32000 },
        id: null,
      })
    })
  }
})
