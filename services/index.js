import * as ML from '../ml_service.js';
import * as Cash from '../cash_service.js';
import * as MetaEngineer from '../meta_engineer.js';
import * as GodOfCode from '../god_of_code.js';

const registry = { ML, Cash, MetaEngineer, GodOfCode };

export async function runService(service, command, payload = {}) {
  try {
    if (!registry[service]) throw new Error(`Unknown service: ${service}`);
    const mod = registry[service];
    if (typeof mod[command] !== 'function') throw new Error(`No command: ${command} on ${service}`);
    return await mod[command](payload);
  } catch (err) {
    return { error: err.message };
  }
}
