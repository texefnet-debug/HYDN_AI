import * as ML from './ml_service.js'
import * as Cash from './cash_service.js'
import * as MetaEngineer from './meta_engineer.js'
import * as GodOfCode from './god_of_code.js'

export const GPTv2k6 = {
  dna: "Golden Core",
  pillars: { ML, Cash, MetaEngineer, GodOfCode },
  async command(pillar, action, payload = {}) {
    const target = this.pillars[pillar]
    if (target && typeof target[action] === 'function') {
      return target[action](payload)
    }
    return { error: `Unknown command ${pillar}.${action}` }
  }
}
