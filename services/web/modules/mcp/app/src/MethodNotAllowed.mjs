// /mcp runs the Streamable HTTP transport statelessly: one transport per POST,
// no session id, no server-initiated messages. The SDK still answers GET by
// opening a standalone SSE stream, which in stateless mode never carries an
// event, so its response headers are never flushed and the client hangs
// waiting for them (each such GET also leaks a server and transport). The
// spec lets a server that offers no listening stream answer GET with 405;
// DELETE has no session to end. Answer both at once.
export function methodNotAllowed(request, response) {
  response.set('Allow', 'POST')
  response.status(405).json({
    jsonrpc: '2.0',
    error: {
      code: -32000,
      message:
        'Method not allowed: this MCP endpoint is stateless and only accepts POST',
    },
    id: null,
  })
}
