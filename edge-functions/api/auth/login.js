export async function onRequestPost(context) {
  try {
    const { email, password } = await context.request.json();
    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email and password required' }), {
        status: 400, headers: { 'Content-Type': 'application/json' }
      });
    }

    const ip = context.request.headers.get('CF-Connecting-IP') || 'unknown';
    const attempts = parseInt(await auth_kv.get(`rate_limit:${ip}`) || '0');
    if (attempts > 10) {
      return new Response(JSON.stringify({ error: 'Too many attempts. Try later.' }), {
        status: 429, headers: { 'Content-Type': 'application/json' }
      });
    }

    const userData = await auth_kv.get(`user:${email}`, 'json');
    if (!userData) {
      await auth_kv.put(`rate_limit:${ip}`, String(attempts + 1));
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401, headers: { 'Content-Type': 'application/json' }
      });
    }

    const valid = await verifyPassword(password, userData.passwordHash, userData.salt);
    if (!valid) {
      await auth_kv.put(`rate_limit:${ip}`, String(attempts + 1));
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401, headers: { 'Content-Type': 'application/json' }
      });
    }

    const secret = context.env.JWT_SECRET;
    const token = await signJWT({ sub: userData.id, email, role: userData.role }, secret, '2h');
    const refreshToken = await signJWT({ sub: userData.id, type: 'refresh' }, secret, '7d');

    await auth_kv.put(`session:${userData.id}`, JSON.stringify({
      token, refreshToken, expiresAt: Date.now() + 7200000
    }));

    await auth_kv.delete(`rate_limit:${ip}`);

    return new Response(JSON.stringify({
      token, refreshToken,
      user: { id: userData.id, email, role: userData.role }
    }), {
      status: 200, headers: { 'Content-Type': 'application/json' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500, headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, keyMaterial, 256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function verifyPassword(password, storedHash, salt) {
  const hash = await hashPassword(password, salt);
  return hash === storedHash;
}

async function signJWT(payload, secret, expiresIn) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const expSeconds = expiresIn.endsWith('h') ? parseInt(expiresIn) * 3600 : parseInt(expiresIn) * 86400;
  const fullPayload = { ...payload, iat: now, exp: now + expSeconds };
  const enc = new TextEncoder();
  const headerB64 = btoa(JSON.stringify(header)).replace(/=/g, '');
  const payloadB64 = btoa(JSON.stringify(fullPayload)).replace(/=/g, '');
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(signingInput));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g, '');
  return `${signingInput}.${sigB64}`;
}
