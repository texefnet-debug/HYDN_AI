// services/leader_agent.js
// ESM leader agent helpers for HYDN
import { record } from './golden_logs.js';

export function createLeaderProfile(name, skills = []) {
  return {
    id: `leader-${name.replace(/[^a-z0-9]/gi, '')}-${Date.now()}`,
    name,
    skills,
    createdAt: Date.now(),
  };
}

export async function electLeader(candidates = []) {
  // simple election: pick candidate with most skills, fallback to random
  if (!Array.isArray(candidates) || candidates.length === 0) {
    const err = { error: 'no-candidates' };
    await record({ action: 'elect-leader', result: err, ts: Date.now() });
    return err;
  }

  const scored = candidates.map(c => ({
    candidate: c,
    score: (c.skills || []).length
  }));
  scored.sort((a,b)=> b.score - a.score);
  const winner = scored[0].candidate;
  const result = { winnerId: winner.id || null, winnerName: winner.name || null, reason: 'highest-score', scored };
  await record({ action: 'elect-leader', result, ts: Date.now() });
  return result;
}

export async function runLeadershipTask(leader, task) {
  const outcome = {
    leaderId: leader.id,
    leaderName: leader.name,
    task,
    status: 'completed',
    completedAt: Date.now(),
  };
  await record({ action: 'lead-task', leader: { id: leader.id, name: leader.name }, task, outcome });
  return outcome;
}
