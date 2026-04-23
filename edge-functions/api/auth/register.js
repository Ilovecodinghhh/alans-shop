export async function onRequestPost(context) {
  const { email, password, name } = await context.request.json();
  if (!email || !password) {
    return new Response(JSON.stringify({ error: 'Email and password required' }), {
      status: 400, headers: { 'Content-Type': 'application/json' }
    });
  }

  const existing = await auth_kv.get(`user:${email}`);
  if (existing) {
    return new Response(JSON.stringify({ error: 'Email already registered' }), {
      status: 409, headers: { 'Content-Type': 'application/json' }
    });
  }

  const salt = crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);
  const id = crypto.randomUUID();

  const user = { id, email, name: name || '', passwordHash, salt, role: 'user', createdAt: Date.now() };
  await auth_kv.put(`user:${email}`, JSON.stringify(user));
  await auth_kv.put(`user_id:${id}`, JSON.stringify(user));

  return new Response(JSON.stringify({ user: { id, email, name: user.name, role: 'user' } }), {
    status: 201, headers: { 'Content-Type': 'application/json' }
  });
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, keyMaterial, 256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
