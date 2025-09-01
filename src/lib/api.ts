// small fetch helper with timeout + retries
export type FetchExOpts = {
  timeoutMs?: number
  retries?: number
  headers?: Record<string,string>
}

export async function fetchEx(input: string, init: RequestInit = {}, opts: FetchExOpts = {}) {
  const timeoutMs = opts.timeoutMs ?? 4000
  const retries = Math.max(0, opts.retries ?? 1)
  const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {})

  let lastErr: any
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const body = init.body && typeof init.body !== 'string' ? JSON.stringify(init.body) : init.body
      const res = await fetch(input, Object.assign({}, init, { body, headers, signal: controller.signal }))
      clearTimeout(timer)
      const text = await res.text().catch(() => '')
      let json: any = undefined
      try { json = text ? JSON.parse(text) : undefined } catch(e) { json = undefined }
      if (!res.ok) {
        lastErr = { ok: false, status: res.status, statusText: res.statusText, json, text }
        // retry on 5xx or network-ish failures
        if (res.status >= 500 && attempt < retries) {
          await new Promise(r => setTimeout(r, 200 + attempt * 150))
          continue
        }
        return Object.assign({ ok: false }, lastErr)
      }
      return { ok: true, status: res.status, json, text }
    } catch (err) {
      clearTimeout(timer)
      lastErr = err
      if (attempt < retries) await new Promise(r => setTimeout(r, 200 + attempt * 150))
      else return { ok: false, error: String(err) }
    }
  }
  return { ok: false, error: String(lastErr) }
}

export default fetchEx
export type FetchOptions = RequestInit & { timeoutMs?: number, retries?: number };

async function timeoutFetch(input: RequestInfo, opts: FetchOptions = {}) {
  const { timeoutMs = 5000, retries = 1 } = opts;
  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(input, { ...opts, signal: controller.signal });
      clearTimeout(id);
      if (!res.ok && i < retries) continue;
      return res;
    } catch (e) {
      if (i === retries) throw e;
    } finally { clearTimeout(id); }
  }
  throw new Error('unreachable');
}

export async function safeFetch(input: RequestInfo, opts?: FetchOptions) {
  try {
    return await timeoutFetch(input, opts);
  } catch (e) {
    // basic circuit-breaker hook: could broadcast to StatusBar
    console.error('[safeFetch] error', e && e.message);
    throw e;
  }
}
