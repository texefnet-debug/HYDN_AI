import fetchEx from './api'

const ML = import.meta.env.VITE_ML_SERVER || 'http://127.0.0.1:9876'
const GEN = import.meta.env.VITE_GENERATOR_SERVER || 'http://127.0.0.1:9880'
const HOOK = import.meta.env.VITE_GENERATOR_WEBHOOK || 'http://127.0.0.1:9980'

export const ml = {
  train: (payload: any) => fetchEx(`${ML}/ml/train`, { method: 'POST', body: payload }, { timeoutMs: 8000, retries: 1 }),
  optimize: (payload: any) => fetchEx(`${ML}/ml/optimize`, { method: 'POST', body: payload }, { timeoutMs: 8000, retries: 1 }),
  analyze: (payload: any) => fetchEx(`${ML}/ml/analyze`, { method: 'POST', body: payload }, { timeoutMs: 8000, retries: 1 }),
}

export const generator = {
  generate: (payload: any) => fetchEx(`${GEN}/generate`, { method: 'POST', body: payload }, { timeoutMs: 8000, retries: 1 }),
  generated: () => fetchEx(`${GEN}/generated`, { method: 'GET' }, { timeoutMs: 6000, retries: 0 }),
  metrics: () => fetchEx(`${GEN}/metrics`, { method: 'GET' }, { timeoutMs: 6000, retries: 0 })
}

export const webhook = {
  requeue: (payload: any) => fetchEx(`${HOOK}/requeue`, { method: 'POST', body: payload }, { timeoutMs: 6000, retries: 0 })
}

export default { ml, generator, webhook }
