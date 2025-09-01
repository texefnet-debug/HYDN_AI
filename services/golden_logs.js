// ESM wrapper that re-exports from the CJS implementation
import golden from './golden_logs.cjs'

export const append = golden.append
export const LOG = golden.LOG
export const record = golden.record
export const getLogs = golden.getLogs
export default golden
