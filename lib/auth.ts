export const COOKIE = 'ferncliff';

// The cookie holds a hash of the password, so changing the password signs everyone out.
export async function tokenFor(password: string) {
  const data = new TextEncoder().encode('ferncliff-house:' + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function validToken(token: string | undefined) {
  const password = process.env.SITE_PASSWORD;
  if (!password || !token) return false;
  return token === (await tokenFor(password));
}
