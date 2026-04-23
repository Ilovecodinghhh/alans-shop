export const config = {
  matcher: ['/api/commerce/:path*', '/api/pay/:path*', '/api/admin/:path*', '/api/ai/:path*'],
};

export async function middleware(context) {
  const { request, next } = context;

  // CORS
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      },
    });
  }

  // Skip auth for public endpoints
  const url = new URL(request.url);
  const publicPaths = ['/api/auth/', '/api/commerce/products'];
  if (publicPaths.some(p => url.pathname.startsWith(p))) {
    return next();
  }

  // Verify JWT
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json' }
    });
  }

  return next({
    headers: { 'x-auth-token': authHeader.slice(7) },
  });
}
