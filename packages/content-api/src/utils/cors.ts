import type { PayloadRequest } from 'payload'

// CORS configuration that mirrors payload.config.ts
const CORS_CONFIG = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}

export function getCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': CORS_CONFIG.origin,
    'Access-Control-Allow-Methods': CORS_CONFIG.methods.join(', '),
    'Access-Control-Allow-Headers': CORS_CONFIG.allowedHeaders.join(', '),
  }
}

export function createCorsResponse(data: any, options: { status?: number } = {}) {
  return Response.json(data, {
    status: options.status || 200,
    headers: getCorsHeaders(),
  })
}

export function createCorsErrorResponse(error: string, status: number = 500) {
  return Response.json(
    { error },
    {
      status,
      headers: getCorsHeaders(),
    }
  )
}

// Helper to handle OPTIONS requests for preflight
export function handleOptionsRequest(): Response {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(),
  })
}