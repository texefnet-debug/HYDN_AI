// tools/training_gym_runner.js
// Simulate a 30-minute compressed bootup (default duration in minutes)
const argv = require('minimist')(process.argv.slice(2));
const { record } = require('../services/golden_logs');
const { storeBook } = require('../services/golden_library');

const pillar = (argv.pillar || argv.p || 'ML');
const duration = parseInt(argv.duration || argv.d || '30', 10); // minutes

async function runBootup(pillar, durationMin){
  const sessionId = `bootup-${pillar}-${Date.now()}`;
  record({ action: 'bootup-start', pillar, sessionId, durationMin, ts: Date.now() });

  // simulate learning steps
  const steps = Math.max(3, Math.floor(durationMin / 5));
  for(let i=0;i<steps;i++){
    // synthetic learned artifact
    const booklet = { title: `${pillar} Bootlet ${i+1}`, content: `Knowledge chunk ${i+1} for ${pillar}`, quality: Math.round(80 + Math.random()*20) };
    if(booklet.quality >= 85){
      storeBook({ pillar, booklet, sessionId });
      record({ action: 'bootup-artifact-stored', sessionId, pillar, quality: booklet.quality, title: booklet.title });
    } else {
      record({ action: 'bootup-artifact-discarded', sessionId, pillar, quality: booklet.quality, title: booklet.title });
    }
    await new Promise(r=>setTimeout(r, 200));
  }

  record({ action: 'bootup-complete', pillar, sessionId, ts: Date.now() });
  return sessionId;
}

if(require.main===module){
  runBootup(pillar, duration).then(sid=>console.log('Bootup finished', sid)).catch(e=>{console.error(e);process.exit(1)});
}

module.exports = { runBootup };
