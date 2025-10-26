// src/pages/api/test.ts
// Simple test API route

import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({ message: 'Test API route is working!' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};