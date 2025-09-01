// runnable demo: elect a leader and run a leadership task
const { createLeaderProfile, electLeader, runLeadershipTask } = require('../services/leader_agent');

async function demo(){
  const a = createLeaderProfile('Ava', ['ml','meta','monetization']);
  const b = createLeaderProfile('Brock', ['ml']);
  const c = createLeaderProfile('Cleo', ['meta','infra','security','ml']);
  const r = await electLeader([a,b,c]);
  console.log('Election result:', r);
  const leader = (r && r.winnerId) ? [a,b,c].find(x=>x.id===r.winnerId) : a;
  const outcome = await runLeadershipTask(leader, { title: 'Initialize Bootcamp', steps: 3 });
  console.log('Task outcome:', outcome);
}

demo().catch(e=>{ console.error(e); process.exit(1); });
