import { pathToFileURL } from 'node:url';

function originOf(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('Provide an HTTPS origin without credentials, path, query or fragment.');
  }
  return url.origin;
}

function requireCheck(condition, message) {
  if (!condition) throw new Error(message);
}

export async function runSmoke(frontendUrl, apiUrl, { fetcher = fetch, report = console.log } = {}) {
  const frontend = originOf(frontendUrl);
  const api = originOf(apiUrl);
  const results = [];
  const get = (url, options = {}) => fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(15000), ...options });
  async function check(name, run) {
    try {
      await run();
      results.push({ name, ok: true });
      report(`PASS ${name}`);
    } catch (error) {
      results.push({ name, ok: false });
      report(`FAIL ${name}: ${error.message}`);
    }
  }

  await check('Frontend serves its app and compiled API origin', async () => {
    const response = await get(`${frontend}/`);
    requireCheck(response.ok, `Frontend returned HTTP ${response.status}`);
    requireCheck(response.headers.get('content-type')?.includes('text/html'), 'Expected HTML');
    const html = await response.text();
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(match => new URL(match[1], frontend));
    const assets = scripts.filter(url => url.origin === frontend && /\.m?js$/.test(url.pathname));
    requireCheck(assets.length > 0, 'No same-origin JavaScript entry asset found');
    let found = false;
    for (const asset of assets) {
      const entry = await get(asset.href);
      requireCheck(entry.ok, `Entry asset returned HTTP ${entry.status}`);
      if ((await entry.text()).includes(api)) found = true;
    }
    requireCheck(found, 'API origin not found in entry bundle; check VITE_API_URL, fresh build or chunk layout');
  });

  await check('API health (not JSON demo mode)', async () => {
    const response = await get(`${api}/health`);
    requireCheck(response.status === 200, `Health returned HTTP ${response.status}`);
    const body = await response.json();
    requireCheck(body.status === 'ok' && body.database !== 'json', 'Unhealthy or running in JSON demo mode');
  });

  await check('Browser CORS preflight', async () => {
    const response = await get(`${api}/bookings`, { method: 'OPTIONS', headers: {
      Origin: frontend, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization,content-type'
    } });
    requireCheck(response.ok, `Preflight returned HTTP ${response.status}`);
    requireCheck(response.headers.get('access-control-allow-origin') === frontend, 'Expected exact FRONTEND_ORIGIN');
    const methods = (response.headers.get('access-control-allow-methods') || '').toUpperCase().split(/\s*,\s*/);
    const headers = (response.headers.get('access-control-allow-headers') || '').toLowerCase().split(/\s*,\s*/);
    requireCheck(methods.includes('POST') && headers.includes('authorization') && headers.includes('content-type'), 'Missing CORS method or headers');
  });

  await check('Unauthorized API request is rejected', async () => {
    const response = await get(`${api}/auth/me`, { headers: { Origin: frontend } });
    requireCheck(response.status === 401, `Expected HTTP 401; received ${response.status}`);
    requireCheck(response.headers.get('access-control-allow-origin') === frontend, 'CORS header missing on API error');
    const body = await response.json();
    requireCheck(typeof body.error === 'string', 'Expected JSON error body');
  });

  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 4) throw new Error('Usage: node scripts/cloud-smoke.mjs <frontend-https-origin> <api-https-origin>');
    const results = await runSmoke(process.argv[2], process.argv[3]);
    const passed = results.filter(result => result.ok).length;
    console.log(`${passed}/${results.length} read-only checks passed. Authenticated business flows still require QA.`);
    process.exitCode = passed === results.length ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
