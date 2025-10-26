// frontend/src/middleware.js
import { defineMiddleware } from 'astro/middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  // In Astro, we can't access localStorage on the server side
  // So we'll handle authentication on the client side and pass data as needed
  
  // For now, just continue to the next middleware/page
  const response = await next();
  return response;
});